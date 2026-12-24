// Rainbow Pets — the page (game by Daniel Espinoza; the rules are rules.js). Micatro's look: its swirling background,
// font, buttons and sounds. One table renderer, drawn ONLY from a seat's view (rules.js view()), for every mode:
//   normal      : the menu; a match against the computer on this device (Quick Match, the Painter's Path), or an online
//                 match the server plays (server/rpets_pvp.mjs); friends watch it live (publish-rpets)
//   ?spectate=u : read-only, a friend's published view
//   ?replay=<p> : read-only, a finished match re-played from its recipe (save.js packReplay), with clip links (&t=)
// Keyboard, controller and touch: every control is a button on the page; the arrows / stick move a focus ring between
// them (site/input.js + poketactica/js/nav.js spatialNext), Z presses, X steps back, Enter opens the menu, C passes.
import * as R from './rules.js';
import { choose } from './ai.js';
import * as SV from './save.js';
import * as SOLO from './solo.js';
import { petPic, cardUrl, colorUrl, matUrl, shapeSvg, SWATCH_SHAPE_NAME, logoUrl } from './art.js';
import { paletteMatUrl } from './palettemat.js';
import { inkBurst, inkSplat, inkClash, inkFly, inkRain, inkStats, inkSet, INK_WIND } from './ink.js';
import * as Stars from '/site/stars.js';
import { startInput } from '/site/input.js';
import { clipStart, copyClip } from '/site/clip.js';
import { askText } from '/site/osk.js';
import { spatialNext } from '/poketactica/js/nav.js';
import { sound } from '../../micatro/js/ui/sound.js';
import { paintSfx, paintLog } from './paintsfx.js';
import * as LEARN from './learn.js';
import * as COL from './collection.js';
import * as EDITIONS from './editions.js';
import * as TEAMS from './teams.js';
import { loadFont } from '../../micatro/js/ui/assets.js';

const params = new URLSearchParams(location.search);
const SPECTATE = (params.get('spectate') || '').trim().toLowerCase();
const REPLAY = params.get('replay') ? SV.unpackReplay(params.get('replay')) : null;
const MODE = params.get('replay') ? 'replay' : SPECTATE ? 'spectate' : 'normal';
export const ONLINE_WIN = SOLO.ONLINE_WIN;   // (stars for winning an online match: the server pays them)
const CPU_STEP_MS = 650;

const app = document.getElementById('app');
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const btn = (label, cls, fn) => { const b = h('button', 'btn ' + cls, label); b.type = 'button'; b.addEventListener('click', (e) => { sound.play('button'); fn(e); }); return b; };
const CN = R.COLOR_NAME, CH = R.COLOR_HEX;
let net = null;
// The studio's mood (css/studio.css): which paint is on the table says whose turn it is, and how the match ended.
const mood = (m) => { document.body.dataset.mood = m; };
/** A color's name in a sentence: a dot of the paint, then the word in ink. */
const cword = (hex, word) => `<b class="rp-cword" style="--c:${esc(hex)}"><i></i>${esc(word)}</b>`;

// ------------------------------------------------------------------ the state of the page
// M: the match on the table. { kind: 'local' | 'online' | 'replay' | 'spectate', V (the view drawn), seat (mine),
//   S (local / replay: the whole match), setup, actions, mode ('quick' | 'path'), stage, lid (online), n (online) }
let M = null;
let sel = null;          // what the player has picked: { k: 'card', card } | { k: 'pet', uid } | { k: 'throw', from, slot } | { k: 'extra', uid }
let info = null;         // the Pet shown in the side panel
let publisher = null, overShown = false, paid = false;
const feedLines = [];

// ------------------------------------------------------------------ words
const petName = (V, uid) => (V.pets[uid] ? V.pets[uid].name : 'a Pet');
// ("You" only to the one playing: a spectator gets the player's own view, and reads the player's name instead)
const playing = () => !!M && (M.kind === 'local' || M.kind === 'online');
const isYou = (V, s) => playing() && !!s && s === V.me;
const seatName = (V, s) => { const p = V.players.find((x) => x.seat === s); return p ? (isYou(V, p.seat) ? 'You' : p.name) : '?'; };
// (Tag-Team: the seats playing together; a partner's Pets are played as your own)
const sideOfV = (V, s) => (V.teams && V.teams.find((t) => t.includes(s))) || [s];
const isAlly = (V, s) => !!V.me && !!s && sideOfV(V, V.me).includes(s);
const isPartner = (V, s) => !!V.teams && s !== V.me && isAlly(V, s);
const teamName = (V, seats) => seats.map((s) => seatName(V, s)).join(' & ');
const iWon = (V) => R.wonBy(V.over, V.me);
/** Who won, in words (a team's names in Tag-Team). */
const winnerName = (V) => (V.over.winners && V.over.winners.length ? teamName(V, V.over.winners) : seatName(V, V.over.winner));
const winVerb = (V) => (V.over.winners && V.over.winners.length > 1) || isYou(V, V.over.winner) ? 'win' : 'wins';
/** Each seat's own color: its name on its board and its tag on its Pets on the Canvas (whose Pet is that?). */
const SEAT_HUE = { a: '#ffd23f', b: '#ff7eb6', c: '#5ecbff', d: '#b48cff' };
const seatHue = (s) => SEAT_HUE[s] || '#d6dfe0';
const whose = (V, uid) => { const o = V.pets[uid] && V.pets[uid].owner; return isYou(V, o) ? 'your' : seatName(V, o) + "'s"; };
function say(V, e) {
	const c = e.c ? CN[e.c] : '';
	switch (e.t) {
		case 'paint': return `${seatName(V, e.seat)} painted ${petName(V, e.uid)} ${c}`;
		case 'move': return `${seatName(V, e.seat)} moved ${petName(V, e.uid)} to the ${CN[e.to]} spot` + (e.covers ? `, covering ${petName(V, e.covers)}` : '');
		case 'throw': return `${petName(V, e.uid)} threw ${c} at ${whose(V, e.to)} ${petName(V, e.to)}`;
		case 'splat': return `Splat! ${petName(V, e.uid)} is ${V.pets[e.uid] ? V.pets[e.uid].shade : ''} now`;
		case 'paper': return `"Not so fast!" ${seatName(V, e.seat)} blocked it with a Newspaper`;
		case 'gamestart': return '🎨 Game Start!';
		case 'wipe': return `${petName(V, e.uid)} was wiped out!`;
		case 'shift': return `${petName(V, e.uid)} moved to the ${CN[e.to]} spot`;
		case 'back': return `${petName(V, e.uid)} went back to the Palette`;
		case 'extra': return `${petName(V, e.uid)} came onto the Palette`;
		case 'heal': return `${petName(V, e.uid)} was healed`;
		case 'healall': return `${seatName(V, e.seat)}'s Pets healed`;
		case 'pass': return e.auto ? null : `${seatName(V, e.seat)} passed`;
		case 'turn': return `— ${seatName(V, e.seat) === 'You' ? 'Your' : seatName(V, e.seat) + "'s"} turn (${e.turn}) —`;
		case 'out': return `${seatName(V, e.seat)} ${isYou(V, e.seat) ? 'are' : 'is'} out` + (e.why === 'covered' ? ': no Pets in play' : '');
		case 'concede': return `${seatName(V, e.seat)} left the match`;
		case 'stalemate': return 'The decks are spent: a stalemate';
		case 'over': return e.team && e.team.length ? `${teamName(V, e.team)} win!` : e.seat ? `${seatName(V, e.seat)} ${isYou(V, e.seat) ? 'win' : 'wins'}!` : 'A draw!';
		case 'miss': return 'The throw missed';
		case 'power': return `⚡ ${petName(V, e.uid)}: ${e.name}!`;
		case 'transform': return `✨ ${e.from} transformed into ${e.to}!`;
		case 'zap': return `⚡ ${petName(V, e.uid)}'s force field scrapped the ${c}`;
		case 'upstander': return `${petName(V, e.uid)} stood up for ${petName(V, e.from)}: the throw goes at ${petName(V, e.uid)}`;
		case 'saved': return `${petName(V, e.uid)} can't be wiped out!`;
		case 'show': return `${seatName(V, e.seat)} drew and showed ${e.c === 'N' ? 'a Newspaper' : CN[e.c]}${e.name ? ' (' + e.name + ')' : ''}`;
		case 'warded': return `${petName(V, e.uid)} can't be splatted by ${CN[e.c]} now (Flutter By): the color is scrapped`;
		case 'shove': return `${petName(V, e.uid)} moves ${petName(V, e.hit)} off the Canvas`;
		case 'swap': return `${petName(V, e.uid)} and ${petName(V, e.with)} swap colors`;
		case 'boom': return `💥 ${petName(V, e.uid)}: every Pet is moved off the Canvas`;
		case 'topow': return `${petName(V, e.uid)} covers ${petName(V, e.under)} instead (Topow)`;
		case 'boil': return `♨ ${petName(V, e.uid)}'s boiling water wipes out ${petName(V, e.hit)}`;
		case 'scrap': return `The ${c} on ${petName(V, e.uid)} was scrapped`;
		case 'float': return `The ${c} floated from ${petName(V, e.from)} to ${petName(V, e.uid)}`;
		case 'charge': return `${petName(V, e.uid)} took ${e.k} color${e.k === 1 ? '' : 's'} from the Rivals' scrap piles`;
		case 'freeze': return `${seatName(V, e.seat)}'s Pets lost their powers`;
		case 'thaw': return `${seatName(V, e.seat)}'s Pets have their powers back`;
		case 'footprints': return `${petName(V, e.uid)} left little footprints on the ${CN[e.spot]} spot`;
		case 'nowipe': return 'No Pet can be wiped out for the rest of the game!';
		case 'pdraw': return e.k ? `${seatName(V, e.seat)} drew ${e.k}` : null;
		case 'dino': return `All the colors on ${seatName(V, e.seat)}'s Pets were scrapped`;
		case 'hide': return `${petName(V, e.uid)} hid under ${petName(V, e.under)}`;
		case 'reveal': return `${petName(V, e.uid)} was revealed!`;
		case 'retreat': return `${petName(V, e.uid)} flew back to the Palette`;
		// (rules rev 10: the second printing's first batch)
		case 'blizzard': return `❄ ${seatName(V, e.seat)}'s Rivals can't move to the Canvas until ${seatName(V, e.seat)}'s next turn`;
		case 'thawcanvas': return `The Canvas thaws: everyone can move to it again`;
		case 'beam': return `🔊 The next power a Rival of ${seatName(V, e.seat)}'s sets off won't work`;
		case 'beamoff': return null;
		case 'beamed': return `🔊 ${petName(V, e.uid)}'s ${e.name} doesn't work (Sound Beam)`;
		case 'shrink': return `${petName(V, e.uid)} shrinks and hides: ${e.k ? e.k + ' color' + (e.k === 1 ? '' : 's') + ' back to the hand' : 'nothing on her'}`;
		case 'blast': return e.k ? `${e.k} card${e.k === 1 ? '' : 's'} blasted from ${seatName(V, e.seat)}'s deck into the scrap pile` : null;
		case 'flowered': return `${seatName(V, e.seat)}'s Flower Shield keeps their cards`;
		case 'mindblown': return `🤯 ${petName(V, e.uid)} is painted with ${e.k} color${e.k === 1 ? '' : 's'} from the scrap pile`;
		case 'destruction': return `💥 ${petName(V, e.uid)}: every Pet on the Canvas is wiped out!`;
		case 'mischief': return `🌙 ${petName(V, e.hit)} can only throw colors at its teammates now (Midnight Mischief)`;
		case 'noheal': return `Pets can't be healed (Bad Vibes)`;
		case 'stuck': return `${petName(V, e.uid)} sticks to the Canvas (Sticky Caramel)`;
		// (rules rev 11)
		case 'take': return `${seatName(V, e.seat)} took the ${c} off ${petName(V, e.uid)}${e.name ? ' (' + e.name + ')' : ''}`;
		case 'peek': return `👀 ${seatName(V, e.seat)} looks at the Rivals' hands`;
		case 'kaboom': return `💣 ${petName(V, e.uid)}: every Pet on ${seatName(V, e.seat)}'s Palette is wiped out!`;
		case 'hop': return `🔥 ${petName(V, e.uid)} hops to the ${CN[e.to]} spot`;
		case 'handscrap': return `${seatName(V, e.seat)} scrapped a ${c} from the hand`;
		case 'lavaflow': return `🌋 ${petName(V, e.uid)}'s lava scraps the ${c}`;
		case 'handshow': return `${seatName(V, e.seat)} shows their hand: ${e.cs.length ? e.cs.map((x) => (x === 'N' ? 'a Newspaper' : CN[x])).join(', ') : 'nothing'}`;
		case 'coolscrap': return e.k ? `${e.k} cool color${e.k === 1 ? '' : 's'} scrapped from ${seatName(V, e.seat)}'s hand` : null;
		// (rules rev 12)
		case 'chill': return `🧊 ${petName(V, e.uid)}: every other Pet has no powers until ${seatName(V, e.seat)}'s next turn`;
		case 'unchill': return 'Every Pet has its powers back';
		case 'curse': return `${seatName(V, e.seat)} can't paint with ${c} for the rest of the game`;
		case 'fakeout': return `🎭 ${petName(V, e.uid)} fakes it out: not wiped out`;
		case 'scorch': return `⚡ The colors on ${petName(V, e.uid)} were scrapped`;
		case 'mighty': return `${petName(V, e.uid)} is small but mighty: ${petName(V, e.hit)} is wiped out`;
		case 'warheart': return `${petName(V, e.uid)}'s War-Forged Heart: 2 cards drawn`;
		case 'voidclaws': return `${petName(V, e.uid)}'s Void Claws wipe out ${petName(V, e.hit)}`;
		case 'reshuffle': return `${seatName(V, e.seat)} shuffled ${e.k} card${e.k === 1 ? '' : 's'} from the scrap pile into the deck`;
		// (rules rev 13)
		case 'scam': return `💸 ${petName(V, e.uid)} would be wiped out... but he has a deal to offer`;
		case 'scammed': return `💸 ${petName(V, e.uid)} swaps with ${petName(V, e.with)}: ${seatName(V, e.to)} has him now, ${seatName(V, e.from)} has ${petName(V, e.with)}`;
		case 'watch': return `🔭 ${petName(V, e.uid)} watches the Canvas: 1 card drawn`;
		case 'lavapaint': return `🌋 Painted with red: ${petName(V, e.uid)} is wiped out (Lava Paint)`;
		case 'nonepass': return `🛡 None shall pass: the ${c} is scrapped and ${petName(V, e.hit)} is wiped out`;
		case 'handgone': return `🔥 ${seatName(V, e.seat)}'s whole hand (${e.k}) was scrapped`;
		// (rules rev 16)
		case 'zaphand': return `⚡ ${petName(V, e.uid)} zaps a card out of ${seatName(V, e.seat)}'s hand: ${e.c === 'N' ? 'a Newspaper' : CN[e.c]}, scrapped`;
		case 'lightning': return `⚡ ${petName(V, e.uid)}'s Lightning: ${petName(V, e.hit)} targeted ${petName(V, e.at)} and is wiped out`;
		case 'daylight': return `☀ ${petName(V, e.uid)} would be wiped out... it turns back instead (Daylight)`;
		case 'stone': return `🪨 Stone Guardian: the ${c} can't splat ${petName(V, e.uid)}`;
		// (rules rev 17)
		case 'explore': return `🚀 ${petName(V, e.uid)} explores: ${seatName(V, e.seat)} takes a card from the deck`;
		case 'hatch': return `🐱 ${petName(V, e.uid)}: ${seatName(V, e.seat)} puts a card at the bottom of the deck`;
		case 'bottom': return `🫐 ${petName(V, e.uid)}: the bottom card of ${seatName(V, e.seat)}'s deck is ${e.c === 'N' ? 'a Newspaper' : CN[e.c]}${e.c === 'B' ? '!' : ''}`;
		case 'lava': return `🌋 The ${CN[e.spot]} spot turns to lava: no Pet can move there`;
		case 'lavaoff': return `${petName(V, e.uid)}'s lava cools: the spots are open again`;
		case 'withdraw': return `🐢 ${petName(V, e.uid)} withdraws into its shell until its painter's next turn`;
		case 'unwithdraw': return `${petName(V, e.uid)} comes out of its shell`;
		default: return null;
	}
}
const SOUND_OF = { paper: 'paper1', over: 'win' };   // (the kit's sounds: paper and the win)
// THE SOUND OF PAINT (paintsfx.js; owner 2026-12-10): what happens on the table sounds like paint. A swatch's color is
// its pitch (e.c). A paint is a brush stroke and a light splat; a throw that lands is a full one.
const PAINT_OF = { paint: ['brush', 'splat'], splat: ['splat'], wipe: ['wipe'], move: ['plop'], shift: ['squelch'], back: ['squelch'], extra: ['plop'], retreat: ['plop'], zap: ['drip'], warded: ['thud'], power: ['sparkle'], transform: ['sparkle', 'squelch'], heal: ['sparkle'], draw: ['pop'], boom: ['wipe'] };
const psfx = (name, o) => paintSfx(sound, name, o);
let lastLogN = -1;
/** New lines of the match's log: into the feed, with a sound and a toast for the big ones. */
// (what just happened to which Pet: drawn on the next render as a short animation; FX_OF maps log events to effects)
const FX_OF = { paint: 'paint', splat: 'splat', move: 'move', shift: 'move', back: 'move', extra: 'move', heal: 'heal', transform: 'transform', power: 'power', zap: 'zap', reveal: 'move', saved: 'power' };
let fx = {};
// THE PAINT (ink.js; owner 2026-12-08: particle effects and paint animations). What just happened is queued here with
// where its Pet stood, and played once the table is drawn again: a paint or a splat is a blot with flung drops in its
// swatch's color, a wipe-out is the Pet's 2 swatches bursting apart, a move a puff, a transform a small rainbow.
let inkQueue = [], shownV = null;
/** The middle of a Pet's card on the page now, or null if it is not drawn. */
function petSpot(uid) {
	const el = document.querySelector(`.rp-pet[data-uid="${uid}"]`) || document.querySelector(`.rp-chip[data-uid="${uid}"]`);
	if (!el) return null;
	const r = el.getBoundingClientRect();
	return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null;
}
function inkPlay() {
	const q = inkQueue; inkQueue = [];
	const gone = new Set(q.filter((it) => it.e.t === 'wipe').map((it) => it.e.uid));   // (a Pet wiped out just now: its paint is shown where it stood)
	for (const it of q) {
		const e = it.e, now = petSpot(e.uid), p = gone.has(e.uid) ? it.was || now : now || it.was;
		if (e.t === 'boom') { const cv = document.querySelector('.rp-canvas'), r = cv && cv.getBoundingClientRect(); if (r) R.WHEEL.forEach((c, i) => inkSplat(r.left + r.width * (0.2 + 0.12 * i), r.top + r.height * (0.3 + 0.4 * (i % 2)), CH[c], r.width * 0.11, { drops: 10, power: 1.4 })); continue; }
		if (!p) continue;
		const size = Math.max(22, p.w * 0.5);
		if (e.t === 'paint') inkSplat(p.x, p.y, CH[e.c], size * 0.8, { drops: 12 });
		else if (e.t === 'splat') inkSplat(p.x, p.y, CH[e.c], size * 1.15, { drops: 20, power: 1.3 });
		else if (e.t === 'wipe') { const cs = it.colors || ['K', 'W']; inkClash(p.x, p.y, CH[cs[0]], CH[cs[1]], size); }
		else if (e.t === 'move' || e.t === 'shift' || e.t === 'back' || e.t === 'extra') inkBurst(p.x, p.y + p.w * 0.4, it.hue || '#fff', { n: 9, power: 0.55, up: 0.1 });
		else if (e.t === 'transform') ['R', 'Y', 'B'].forEach((c, i) => inkSplat(p.x + (i - 1) * size * 0.5, p.y, CH[c], size * 0.55, { drops: 7 }));
		else if (e.t === 'zap' || e.t === 'warded') inkBurst(p.x, p.y, CH[e.c] || '#fff', { n: 14, power: 0.9 });
		else if (e.t === 'heal') inkBurst(p.x, p.y, '#ffffff', { n: 12, power: 0.6, up: 0.9 });
	}
}
// THE PAINT STAYS (owner, 2026-12-10: "paint splats can start to fade after 10 seconds"). A paint, a splat or a wipe-out
// leaves a blot on the table where the Pet stood: behind the Pet's card, on the mat, bigger than the card. It is whole
// for STAIN_HOLD, then fades away over STAIN_FADE. The table is built anew on every change, so the blots are kept here
// (where, what color, since when) and drawn again each time, each at the age it has.
export const STAIN_HOLD = 10000, STAIN_FADE = 20000, STAIN_MAX = 36;
let stains = [], stainN = 1;
const stainMs = () => { const o = window.__rpStain || {}; return { hold: o.hold || STAIN_HOLD, fade: o.fade || STAIN_FADE }; };   // (the tests shorten it)
/** Where a Pet is on the table: 'c:<Canvas color>', 'p:<seat>:<Palette spot>', or null (not on a spot). */
function whereOf(V, uid) {
	if (!V || !uid) return null;
	for (const c of R.WHEEL) if ((V.canvas[c] || []).includes(uid)) return 'c:' + c;
	for (const P of V.players) { const i = P.palette.findIndex((st) => st.includes(uid)); if (i >= 0) return 'p:' + P.seat + ':' + i; }
	return null;
}
function stain(at, hex, k = 1) {
	if (!at || !hex) return;
	const n = stainN++;
	stains.push({ at, c: hex, born: Date.now(), k, shape: 1 + (n % 3), turn: (n * 137) % 360, dx: ((n * 53) % 21) - 10, dy: ((n * 29) % 17) - 8 });
	const here = stains.filter((s) => s.at === at); if (here.length > 4) stains.splice(stains.indexOf(here[0]), 1);   // (a spot keeps its 4 newest blots)
	if (stains.length > STAIN_MAX) stains.shift();
}
/** Draws the blots that are still on the table into the table just built (render). */
function drawStains() {
	const { hold, fade } = stainMs(), now = Date.now();
	stains = stains.filter((s) => now - s.born < hold + fade);
	for (const s of stains) {
		const [kind, a, b] = s.at.split(':');
		const host = kind === 'c' ? app.querySelector(`.rp-cspot[data-spot="${a}"]`) : (app.querySelector(`.rp-board[data-seat="${a}"] .rp-palette`) || { children: [] }).children[+b];
		if (!host) continue;
		const el = h('span', 'rp-stain s' + s.shape, '<i></i>');
		el.dataset.c = s.c;
		el.style.cssText = `--c:${s.c};--turn:${s.turn}deg;--dx:${s.dx}%;--dy:${s.dy}%;--k:${s.k};--age:${((now - s.born) / 1000).toFixed(2)}s;--hold:${hold / 1000}s;--fade:${fade / 1000}s`;
		host.prepend(el);
	}
}
const INK_OF = new Set(['paint', 'splat', 'wipe', 'move', 'shift', 'back', 'extra', 'transform', 'zap', 'warded', 'heal', 'boom']);
function playLog(V, quiet) {
	if (lastLogN < 0) { stains = []; if (V.n || !V.log.some((e) => e.t === 'gamestart')) { lastLogN = V.n; return; } }   // (a match just opened: a clean table; a NEW one (rules 19) shows its Game Start and what came of it)
	const swatches = {};   // (each Pet's 2 swatches as this batch of events changes them: a wipe-out bursts in the 2 that clashed)
	const now2 = (uid) => swatches[uid] || (swatches[uid] = shownV && shownV.pets[uid] ? shownV.pets[uid].colors.slice() : null);
	for (const e of V.log) {
		if (e.n <= lastLogN) continue;
		if ((e.t === 'paint' || e.t === 'splat') && e.uid && (e.slot === 0 || e.slot === 1) && now2(e.uid)) swatches[e.uid][e.slot] = e.c;
		const line = say(V, e); if (line) { feedLines.unshift({ text: line, c: e.c || null, t: e.t }); if (feedLines.length > 40) feedLines.pop(); }
		if (quiet) continue;
		if (line) speak(line);
		if (INK_OF.has(e.t) && (e.uid || e.t === 'boom')) { const cs = e.uid ? now2(e.uid) : null; inkQueue.push({ e, was: e.uid ? petSpot(e.uid) : null, colors: cs ? cs.slice() : null, hue: V.pets[e.uid] ? V.pets[e.uid].hue : null }); }
		// (the paint that stays: where the Pet is, or was before this change wiped it out)
		if (e.t === 'paint' || e.t === 'splat') stain(whereOf(V, e.uid) || whereOf(shownV, e.uid), CH[e.c], e.t === 'splat' ? 1.12 : 1);
		else if (e.t === 'wipe') { const cs = now2(e.uid) || ['K', 'W'], at = whereOf(shownV, e.uid) || whereOf(V, e.uid); stain(at, CH[cs[0]], 1.2); stain(at, CH[cs[1]], 1.2); }
		else if (e.t === 'boom') R.WHEEL.forEach((c) => stain('c:' + c, CH[c], 1));
		if (FX_OF[e.t] && e.uid) fx[e.uid] = { t: FX_OF[e.t], c: e.c ? CH[e.c] : null };
		if (SOUND_OF[e.t]) sound.play(SOUND_OF[e.t]);
		if (PAINT_OF[e.t] && (e.t !== 'draw' || isYou(V, e.seat))) PAINT_OF[e.t].forEach((nm, i) => psfx(nm, { c: e.c, vol: e.t === 'paint' && i ? 0.55 : 1 }));   // (a card drawn pops only for the painter who drew it)
		if (e.t === 'paper') psfx('thud');
		if (e.t === 'wipe') toast(`${petName(V, e.uid)} wiped out!`);
		if (e.t === 'over') R.WHEEL.forEach((c) => stain('c:' + c, CH[c], 1.1));   // (the end: the whole Canvas is painted, each spot its color)
		if (e.t === 'paper') toast('Not so fast! 📰');
		if (e.t === 'power' || e.t === 'transform') showcase(V, e);
	}
	lastLogN = V.n;
}
let toastT = null;
function toast(text) {
	let t = document.querySelector('.rp-toast'); if (!t) { t = h('div', 'rp-toast'); document.body.appendChild(t); }
	t.setAttribute('role', 'status'); t.textContent = text; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2200);
}

// A POWER IS SHOWN (owner, 2026-12-10: "as polished as MTG Arena"): the Pet's card comes up big in the middle of the table
// with the power's name and what it says, for a moment, and goes. It takes no clicks and holds nothing up: the match goes
// on under it. Several at once are shown one after the other (3 at most: the rest are said in the log, as all of them are).
export const SHOW_MS = 1700;
let showQ = [], showBusy = false;
const showMs = () => window.__rpShowMs || SHOW_MS;   // (the tests shorten it)
function showcase(V, e) {
	const p = V.pets[e.uid];
	if (!p || showQ.length >= 3) { toast(say(V, e)); return; }
	const pw = e.t === 'power' && p.powers ? p.powers.find((x) => x.name === e.name) : null;
	showQ.push({ uid: e.uid, title: e.t === 'transform' ? e.to + '!' : e.name, sub: e.t === 'transform' ? `${e.from} transforms` : `${whose(V, e.uid)} ${p.name}`.replace(/^./, (ch) => ch.toUpperCase()), text: pw ? pw.text : '', url: cardUrl(p.id, p.f), hue: p.hue, kind: e.t });
	if (!showBusy) nextShow();
}
function nextShow() {
	const it = showQ.shift();
	if (!it) { showBusy = false; return; }
	showBusy = true;
	const el = h('div', 'rp-showcase', `${it.url ? `<img class="rp-show-card" src="${it.url}" alt="" draggable="false">` : ''}<div class="rp-show-say"><small>${esc(it.sub)}</small><b>${esc(it.title)}</b>${it.text ? `<span>${esc(it.text)}</span>` : ''}</div>`);
	el.dataset.uid = it.uid; el.dataset.kind = it.kind; el.style.setProperty('--hue', it.hue || '#ffd23f'); el.setAttribute('role', 'status');
	document.body.appendChild(el);
	setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); nextShow(); }, 240); }, showMs());
}

// SEE IT BEFORE YOU DO IT (owner, 2026-12-10, polish step 6). With a card picked (or a swatch about to be thrown), the
// swatch under the pointer, the one aimed at in a drag, or the one the keyboard ring is on, says what would come of it:
// the 2 swatches the Pet would have and the blend they make, then what that means: the Canvas spot it could go to (which
// lights up on the Canvas), none, or a wipe-out; and the powers of the Pet that blend would turn on or off.
// It is told from what is on the table (R.mix and the banners on the Pet's card), so it says "would": a power in play
// (a force field, a Newspaper) can still change what happens.
/** What painting / throwing the held color onto swatch k of Pet uid would make: null if nothing is held. */
function outcomeOf(V, uid, k) {
	const pv = V.pets[uid], me = V.players.find((p) => p.seat === V.me);
	const held = sel && sel.k === 'card' ? ((me && me.hand || []).find((c) => c.id === sel.card) || {}).c : sel && sel.k === 'throw' && V.pets[sel.from] ? V.pets[sel.from].colors[sel.slot] : null;
	if (!pv || !held || held === 'N') return null;
	const cs = pv.colors.slice(); cs[k] = held;
	const m = R.mix(cs[0], cs[1], V.opts, V.rev), key = R.blendKey(cs[0], cs[1]);
	const hits = (b) => !b || (b.length === 1 ? m.c === b && !m.wipe : b === key);
	const on = [], off = [];
	if (!m.wipe) for (const x of pv.powers || []) { if (!x.banner) continue; if (hits(x.banner) && !x.on) on.push(x.name); else if (!hits(x.banner) && x.on) off.push(x.name); }
	return { uid, k, held, cs, wipe: !!m.wipe, name: m.name, hex: m.hex, spots: m.wipe ? [] : m.cs, on, off, throwing: sel.k === 'throw', mine: isAlly(V, pv.owner), pet: pv.name };
}
let outcomeFor = null;
function hideOutcome() {
	outcomeFor = null;
	const b = document.querySelector('.rp-outcome'); if (b) b.remove();
	for (const e of document.querySelectorAll('.rp-cspot.is-would')) e.classList.remove('is-would');
}
function showOutcome(sym) {
	if (!sym || !sym.isConnected || !sym.dataset.sym) { hideOutcome(); return; }
	if (outcomeFor === sym.dataset.sym && document.querySelector('.rp-outcome')) return;
	const V = V_(), [uid, ks] = sym.dataset.sym.split(':'), o = V && outcomeOf(V, uid, +ks);
	hideOutcome();
	if (!o) return;
	outcomeFor = sym.dataset.sym;
	const sw = (c) => `<span class="rp-dot" data-c="${c}" title="${CN[c]}">${shapeSvg(c, 18)}</span>`;   // (the maker's icon is the swatch: its color and its shape)
	const what = o.wipe ? `<div class="rp-out-line bad">💥 A clash: ${esc(o.pet)} would be wiped out</div>`
		: o.spots.length ? `<div class="rp-out-line good">➜ It could go to the ${o.spots.map((c) => cword(CH[c], CN[c])).join(' or ')} spot</div>`
			: '<div class="rp-out-line">No Canvas spot is that blend</div>';
	const b = h('div', 'rp-outcome' + (o.wipe ? ' wipe' : o.spots.length ? ' good' : ''), `<div class="rp-out-mix">${sw(o.cs[0])}<i>+</i>${sw(o.cs[1])}<i>=</i><b style="--c:${esc(o.hex || '#888')}">${esc(o.wipe ? 'Clash!' : o.name || '?')}</b></div>${what}${o.on.map((n) => `<div class="rp-out-line pow">⚡ Turns on ${esc(n)}</div>`).join('')}${o.off.map((n) => `<div class="rp-out-line">Turns off ${esc(n)}</div>`).join('')}`);
	b.dataset.sym = outcomeFor; b.dataset.blend = o.wipe ? 'wipe' : o.name || ''; b.setAttribute('role', 'status');
	document.body.appendChild(b);
	// (above the swatch, or under it when there is no room above; kept on the screen)
	const r = sym.getBoundingClientRect(), w = b.offsetWidth, hh = b.offsetHeight;
	const x = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)), above = r.top - hh - 12 >= 4;
	b.style.left = x + 'px'; b.style.top = (above ? r.top - hh - 12 : r.bottom + 12) + 'px'; b.classList.toggle('under', !above);
	for (const c of o.spots) { const spot = document.querySelector(`.rp-cspot[data-spot="${c}"]`); if (spot) spot.classList.add('is-would'); }
}
/** The swatch a pointer over this element would act on: a glowing swatch, or the nearest one of a glowing Pet. */
function symUnder(el, x, y) {
	if (!el || !el.closest) return null;
	const s = el.closest('.rp-sym.is-target'); if (s) return s;
	const pet = el.closest('.rp-pet.is-target'); if (!pet) return null;
	let best = null, bd = 1e9; for (const q of pet.querySelectorAll('.rp-sym.is-target')) { const r = q.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < bd) { bd = d; best = q; } }
	return best;
}
addEventListener('pointermove', (e) => { if (drag || e.pointerType === 'touch') return; const s = sel ? symUnder(e.target, e.clientX, e.clientY) : null; if (s) showOutcome(s); else if (outcomeFor) hideOutcome(); }, true);

// DRAG AND AIM (owner, 2026-12-10). A card is dragged from the hand onto a swatch to paint it; a painted swatch is
// dragged onto a Rival's swatch to throw it; a Pet is dragged onto its Canvas spot to move it. An arrow of the paint
// follows the pointer and the places it can go glow. It is the same play as picking and then clicking (which still
// works, and is how the keyboard and a controller do it): a drag picks the thing when it starts and clicks the target
// when it is let go on one. Let go anywhere else, nothing is played. The table is built anew when the pick changes, so
// the drag is kept here (what, from where) and not on an element.
let drag = null, dragEndedAt = 0;
const DRAG_START = 10;   // (px the pointer must travel before a press is a drag, not a click)
function aimSvg() {
	let s = document.querySelector('.rp-aim');
	if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'rp-aim'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path class="rp-aim-ink"/><path class="rp-aim-paint"/><polygon class="rp-aim-head"/>'; document.body.appendChild(s); }
	return s;
}
const dragSrcEl = (d) => document.querySelector(d.kind === 'card' ? `.rp-card[data-card="${d.id}"]` : d.kind === 'throw' ? `.rp-sym[data-sym="${d.id}"]` : `.rp-pet[data-uid="${d.id}"]`);
/** What the pointer is aiming at: a swatch that glows (the nearest one of the Pet under it), or a Canvas spot to move to. */
function aimAt(x, y) {
	const el = document.elementFromPoint(x, y);
	if (!el || !el.closest) return null;
	const sym = el.closest('.rp-sym.is-target'); if (sym) return sym;
	const pet = el.closest('.rp-pet.is-target');
	if (pet) { let best = null, bd = 1e9; for (const s of pet.querySelectorAll('.rp-sym.is-target')) { const r = s.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < bd) { bd = d; best = s; } } return best; }
	const chip = el.closest('.rp-chip.is-target'); if (chip) return chip;
	const spot = el.closest('.rp-cspot.is-dest'); if (spot) return spot;
	const open = el.closest('.rp-open.is-target'); if (open) return open;
	return null;
}
function dragDown(e) {
	if (!playing() || e.button > 0 || drag || !e.target.closest) return;
	const V = V_(); if (!V || V.over || V.cur !== V.me || V.pending || V.choice) return;
	const card = e.target.closest('.rp-hand .rp-card'), sym = !card && e.target.closest('.rp-sym.is-src'), pet = !card && !sym && e.target.closest('.rp-pet.can-go');
	if (!card && !sym && !pet) return;
	const me = V.players.find((p) => p.seat === V.me);
	if (card) { const c = ((me && me.hand) || []).find((x) => x.id === card.dataset.card); drag = { kind: 'card', id: card.dataset.card, c: c && CH[c.c] ? CH[c.c] : '#bbb' }; }
	else if (sym) { const [u, k] = sym.dataset.sym.split(':'); drag = { kind: 'throw', id: sym.dataset.sym, from: u, slot: +k, c: V.pets[u] ? CH[V.pets[u].colors[+k]] : '#bbb' }; }
	else drag = { kind: 'pet', id: pet.dataset.uid, c: V.pets[pet.dataset.uid] ? V.pets[pet.dataset.uid].hue : '#bbb' };
	Object.assign(drag, { x0: e.clientX, y0: e.clientY, pid: e.pointerId, on: false, target: null });
}
function dragMove(e) {
	if (!drag || e.pointerId !== drag.pid) return;
	if (!drag.on) {
		if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < DRAG_START) return;
		const V = V_(); if (!V) { drag = null; return; }
		drag.on = true;
		sel = drag.kind === 'card' ? { k: 'card', card: drag.id } : drag.kind === 'throw' ? { k: 'throw', from: drag.from, slot: drag.slot } : { k: 'pet', uid: drag.id };
		render(V);
		document.body.classList.add('rp-dragging');
	}
	const src = dragSrcEl(drag), r = src && src.getBoundingClientRect();
	const x0 = r ? r.left + r.width / 2 : drag.x0, y0 = r ? r.top + r.height / 2 : drag.y0, x1 = e.clientX, y1 = e.clientY;
	const t = aimAt(x1, y1);
	if (t !== drag.target) { if (drag.target) drag.target.classList.remove('is-aim'); if (t) t.classList.add('is-aim'); drag.target = t; if (t && t.classList.contains('rp-sym')) showOutcome(t); else hideOutcome(); }
	// the arrow: a curve from the thing dragged to the pointer, lifted in the middle, its head along the curve's end
	// (it bows to one side of the straight line, the upper side, or the left when the line is upright)
	const len = Math.hypot(x1 - x0, y1 - y0) || 1, bow = Math.min(110, len * 0.24), nx = -(y1 - y0) / len, ny = (x1 - x0) / len, side = ny < -0.05 || (Math.abs(ny) <= 0.05 && nx < 0) ? 1 : -1;
	const cx = (x0 + x1) / 2 + nx * bow * side, cy = (y0 + y1) / 2 + ny * bow * side;
	const ax = x1 - cx, ay = y1 - cy, al = Math.hypot(ax, ay) || 1, ux = ax / al, uy = ay / al, hw = 13, hl = 24, bx = x1 - ux * hl, by = y1 - uy * hl;
	const s = aimSvg(), d = `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
	s.style.setProperty('--c', drag.c); s.classList.toggle('on-target', !!t); s.style.display = 'block';
	s.children[0].setAttribute('d', d); s.children[1].setAttribute('d', d);
	s.children[2].setAttribute('points', `${x1.toFixed(1)},${y1.toFixed(1)} ${(bx - uy * hw).toFixed(1)},${(by + ux * hw).toFixed(1)} ${(bx + uy * hw).toFixed(1)},${(by - ux * hw).toFixed(1)}`);
	if (e.cancelable) e.preventDefault();
}
function dragUp(e) {
	if (!drag || (e.pointerId !== drag.pid && e.type !== 'blur')) return;
	const d = drag; drag = null;
	const s = document.querySelector('.rp-aim'); if (s) s.style.display = 'none';
	document.body.classList.remove('rp-dragging'); hideOutcome();
	if (!d.on) return;   // (it never left where it was pressed: a click, handled as one)
	dragEndedAt = Date.now();
	const t = e.type === 'pointerup' ? aimAt(e.clientX, e.clientY) : null;
	if (t) { const go = t.classList.contains('rp-cspot') ? t.querySelector('.b-move-here') : t; if (go) { go.click(); return; } }
	sel = null; const V = V_(); if (V && app.querySelector('.rp-table')) render(V);   // (let go on nothing: nothing is played)
}
addEventListener('pointerdown', dragDown, true);
addEventListener('pointermove', dragMove, { capture: true, passive: false });
addEventListener('pointerup', dragUp, true);
addEventListener('pointercancel', dragUp, true);
addEventListener('blur', dragUp);
// (the click a browser makes of a press and a release is not a play when the two were a drag)
addEventListener('click', (e) => { if (e.isTrusted && Date.now() - dragEndedAt < 80) { e.stopPropagation(); e.preventDefault(); } }, true);
addEventListener('dragstart', (e) => { if (e.target.closest && e.target.closest('#app')) e.preventDefault(); });

// FOR EVERY PAINTER (owner, 2026-12-10, polish step 8). What is drawn is also SAID: every Pet, card, swatch and spot has a
// name a screen reader reads (aria-label), what happens on the table is spoken as it happens (a live region with the
// log's own lines), and the ring the keyboard and a controller move is the page's real focus, so each thing is read as
// the ring lands on it. How the game looks is the painter's to set (Options): bigger text, high contrast, less motion,
// a letter on every swatch.
const blendSay = (pv) => `${pv.colors.map((c) => CN[c]).join(' + ')}, ${pv.shade || 'no blend'}`;
/** A Pet, said: whose, its 2 swatches and blend, where it is, what it can do now. */
function petSay(V, pv, more = {}) {
	const where = whereOf(V, pv.uid), at = !where ? '' : where[0] === 'c' ? `on the ${CN[where.slice(2)]} Canvas spot` : 'on the Palette';
	const on = (pv.powers || []).filter((x) => x.on).map((x) => x.name);
	return [`${pv.name}, ${isYou(V, pv.owner) ? 'yours' : seatName(V, pv.owner) + "'s"}`, blendSay(pv), at, more.go && more.go.length ? `can move to the ${more.go.map((c) => CN[c]).join(' or ')} spot` : '', on.length ? 'power on: ' + on.join(', ') : '', more.sel ? 'picked' : '', more.target ? 'can be painted' : ''].filter(Boolean).join('. ');
}
let liveQ = [], liveT = null;
/** Says a line to a screen reader (politely: it waits its turn; now: it interrupts, for "Your turn"). */
function speak(text, now = false) {
	if (!text) return;
	let el = document.getElementById(now ? 'rp-live-now' : 'rp-live');
	if (!el) { el = h('div', 'rp-sr'); el.id = now ? 'rp-live-now' : 'rp-live'; el.setAttribute('aria-live', now ? 'assertive' : 'polite'); el.setAttribute('role', now ? 'alert' : 'log'); document.body.appendChild(el); }
	if (now) { el.textContent = text; return; }
	liveQ.push(text); if (liveQ.length > 6) liveQ.shift();
	clearTimeout(liveT); liveT = setTimeout(() => { el.textContent = liveQ.join('. '); liveQ = []; }, 60);   // (the lines of one change are said as one)
}
/** The painter's Options, put on the page: classes on <html> that css/studio.css reads; the paint follows "less motion". */
function applyLook() {
	const o = SV.look(), d = document.documentElement;
	d.dataset.text = o.text; d.classList.toggle('rp-contrast', o.contrast); d.classList.toggle('rp-still', o.still); d.classList.toggle('rp-letters', o.letters);
	inkSet(o.still ? false : null);
}
/** Options: how the game is shown. back: where "Done" goes. */
function lookScreen(back) {
	const old = document.querySelector('.rp-look-bg'); if (old) old.remove();
	const bgEl = h('div', 'rp-modal-bg rp-look-bg'), m = h('div', 'rp-panel rp-modal rp-look');
	m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Options');
	const draw = () => {
		const o = SV.look();
		m.innerHTML = '';
		m.appendChild(h('h3', '', 'Options'));
		const line = (label, note, key, choices) => {
			const row = h('div', 'rp-look-row'), set = h('div', 'rp-row rp-chooser');
			row.appendChild(h('div', 'rp-look-label', `<b>${esc(label)}</b><small>${esc(note)}</small>`));
			set.setAttribute('role', 'group'); set.setAttribute('aria-label', label);
			for (const [text, val] of choices) { const on = o[key] === val, b = btn(text, (on ? 'red on' : 'grey') + ` small b-look-${key}-${+val}`, () => { SV.setLook({ [key]: val }); applyLook(); draw(); focusEl(`.b-look-${key}-${+val}`); }); b.setAttribute('aria-pressed', on ? 'true' : 'false'); set.appendChild(b); }
			row.appendChild(set); m.appendChild(row);
		};
		line('Text size', 'the words on panels, buttons and the log', 'text', [['Normal', 0], ['Large', 1], ['Larger', 2]]);
		line('High contrast', 'black on white, heavier lines, no paint on the table', 'contrast', [['Off', false], ['On', true]]);
		line('Less motion', 'no flying paint, no bouncing; things still change', 'still', [['Off', false], ['On', true]]);
		line('Letters on swatches', 'R O Y G B P W K beside each shape', 'letters', [['Off', false], ['On', true]]);
		m.appendChild(h('div', 'muted rp-look-note', 'Sound is the 🔊 switch in the top bar. Every swatch also has its own shape: red a diamond, orange an arrowhead, yellow a circle, green a clover, blue a moon, purple a drop, white a bell, black a fan.'));
		m.appendChild(btn('Done', 'green b-look-done', () => { bgEl.remove(); if (back) back(); }));
	};
	draw();
	bgEl.appendChild(m); document.body.appendChild(bgEl);
	focusFirst(bgEl);
}

// The little pictures beside a board's counts, drawn here (an emoji looks different on every device, and some have none):
// Pets on the Canvas (a framed picture), cards in the deck (a stack), cards in hand (a fan), cards scrapped (a bin).
const svgIcon = (d) => `<svg class="rp-ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = Object.freeze({
	canvas: svgIcon('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6"/><path d="M8 22l4-4 4 4"/>'),
	deck: svgIcon('<rect x="7" y="3" width="12" height="16" rx="2"/><path d="M5 7v12a2 2 0 0 0 2 2h9"/>'),
	hand: svgIcon('<rect x="4" y="6" width="8" height="13" rx="1.5" transform="rotate(-14 8 12)"/><rect x="11" y="5" width="8" height="13" rx="1.5" transform="rotate(12 15 11)"/>'),
	scrap: svgIcon('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>'),
});

// ------------------------------------------------------------------ the top row
function top(right = []) {
	const bar = h('div', 'rp-top');
	bar.appendChild(h('div', 'rp-title', `<img src="${logoUrl(600)}" alt="Rainbow Pets" draggable="false">`));   // (the maker's logo, small)
	bar.appendChild(h('div', 'rp-wallet', `★ <span class="gold" id="rp-stars">${Stars.stars()}</span>`));
	for (const r of right) bar.appendChild(r);
	return bar;
}
const screen = (title, kids = [], right = []) => {
	app.innerHTML = '';
	app.appendChild(top(right));
	const s = h('div', 'rp-screen');
	if (title) s.appendChild(h('h2', '', title));
	for (const k of kids) if (k) s.appendChild(k);
	app.appendChild(s);
	focusFirst();
	return s;
};

// ------------------------------------------------------------------ menu
function menu() {
	M = null; sel = null; stopPublisher(); stopOnline();
	mood('menu');
	syncCollection().then((r) => { if (r === 'changed' && !M && document.querySelector('.rp-home')) menu(); });   // (the collection is on the account)
	const run = SV.loadRun(), st = SV.stats();
	const m = h('div', 'rp-menu');
	if (run) m.appendChild(btn('▶ Continue<small>your match on this device</small>', 'green b-resume', () => resumeLocal(run)));
	const learnBtn = btn(SV.learned() ? 'Learn to Play<small>the first match again (2 minutes)</small>' : 'Learn to Play<small>start here: a first match, a step at a time</small>', (SV.learned() ? 'grey' : 'green') + ' b-learn', () => startLearn());
	if (!SV.learned()) m.appendChild(learnBtn);   // (a new painter: it comes first)
	m.appendChild(btn('Quick Match<small>you against 1 to 3 computer painters</small>', 'blue b-quick', () => quickSetup()));
	m.appendChild(btn(`Painter's Path<small>${SV.pathCleared().length} of ${SOLO.PATH.length} cleared</small>`, 'purple b-path', () => pathScreen()));
	m.appendChild(btn(`Play Online<small>${net && net.isLoggedIn() ? '2 to 4 friends, with a code' : 'sign in (the top bar) to play friends'}</small>`, 'red b-online', () => onlineScreen()));
	// (the studio: packs, and what they fill)
	{ const L = colNow(), pr = COL.progress(L, R.ROSTER), free = COL.freePack(L); m.appendChild(btn(`Packs<small>${free ? 'your first pack is free!' : COL.PACK_SIZE + ' cards · ' + COL.PACK_COST + ' ★'} · ${pr.cards} of ${pr.ofCards} cards</small>${free ? '<i class="rp-badge">FREE</i>' : ''}`, 'orange tile b-packs', () => packsScreen()));
		m.appendChild(btn(`Teams<small>${teamsNow().length ? teamsNow().length + ' saved' : 'build your team of 6'}</small>`, 'green tile b-teams', () => teamsScreen()));
		m.appendChild(btn(`Collection<small>${pr.cards} of ${pr.ofCards} cards</small>`, 'blue tile b-collection', () => collectionScreen()));
		m.appendChild(btn('Gallery<small>every card, big</small>', 'red tile b-gallery', () => galleryScreen())); }
	m.appendChild(btn('Replays<small>your last matches</small>', 'grey mini b-replays', () => replaysScreen()));
	m.appendChild(btn('How to Play<small>the rules</small>', 'grey mini b-howto', () => howTo()));
	if (SV.learned()) { learnBtn.classList.add('mini'); m.appendChild(learnBtn); }
	m.appendChild(btn('Options<small>text size, contrast, motion</small>', 'grey mini b-look', () => lookScreen(() => focusEl('.b-look'))));
	const hero = h('div', 'rp-hero');   // (six of the maker's own cards, fanned and bobbing)
	['p1', 'p10', 'p18', 'p41', 'p13', 'p5'].forEach((id, i) => { const p = h('div', 'rp-hero-card'); p.style.backgroundImage = `url("${cardUrl(id, 0)}")`; p.style.setProperty('--tilt', ((i - 2.5) * 5) + 'deg'); p.style.setProperty('--drop', (Math.abs(i - 2.5) * 5) + 'px'); p.style.animationDelay = (i * 0.18) + 's'; p.title = R.petById(id).name; hero.appendChild(p); });
	const credit = h('div', 'rp-credit', `A game by <b>Daniel Espinoza</b>. Every Pet was made by a young artist, named on its card.<br><span class="muted">${st.played} played · ${st.won} won · stars are won by winning, signed in</span>`);
	// THE FRONT OF THE GAME (owner, 2026-12-10, polish step 9): its name big, six of the maker's cards big, the buttons beside them
	const home = h('div', 'rp-home'), front = h('div', 'rp-home-hero');
	// (the maker's logo: Dan, 2026-12-10. The owner the same day: his logo everywhere, in place of the pixel-font title)
	const logo = h('h1', 'rp-logo', `<img src="${logoUrl(1200)}" srcset="${logoUrl(600)} 600w, ${logoUrl(1200)} 1200w" sizes="(max-width: 700px) 86vw, 520px" alt="Rainbow Pets" draggable="false">`); logo.setAttribute('aria-label', 'Rainbow Pets');
	front.append(logo, hero, credit);
	home.append(front, m);
	screen('', [home]);
}

// ------------------------------------------------------------------ how to play
function howTo(back = menu) {
	const d = h('div', 'rp-panel rp-howto', `
		<h3>Goal</h3><p>You are a <b>painter</b>. Put 3 of your Pets on the Canvas at the same time, or put every Rival out. A painter is out when all their Pets are wiped out, or when they start a turn with none of their Pets in play (every one covered) and no Extra Pets left to bring in.</p>
		<h3>Your turn</h3><ul><li>You draw 1 Color Card.</li><li>Then up to 3 actions, each once: <b>Paint</b> 1 of your Pets with a Color Card from your hand, <b>Move</b> 1 of your Pets from your Palette to the Canvas, and let 1 of your Pets <b>Throw</b> a swatch.</li><li>Your turn ends after all 3, or when you pass (C).</li></ul>
		<h3>Tag-Team (2v2)</h3><p>Two teams of 2. Partners take their turns one after the other and play each other's Pets as their own. Each partner paints 1 and throws 1, but the team moves only 1 Pet a team turn. 3 of the team's Pets on the Canvas wins.</p>
		<h3>Swatches and blends</h3><ul><li>One color is a <b>swatch</b>. A Pet has 2: the ones printed on its card are its <b>innate swatches</b>; a Color Card laid over one is a <b>throwable swatch</b> (the top card is the one that shows, and the one its Pet can throw).</li><li>A Pet's 2 swatches together are its <b>blend</b>, and every blend has a name (orange + yellow is Saffron, white + blue is Sky).</li><li>Red + yellow is the blend Orange, yellow + blue is Green, red + blue is Purple; 2 of the same swatch is that color. <b>Red, yellow and blue can't be blended:</b> a Pet is red, yellow or blue only when both its swatches are.</li><li><b>Only the blends named for a Canvas color go to the Canvas.</b> Two of orange, green and purple (Olive, Russet, Slate) have no spot: a green Pet on the Canvas that gets an orange becomes Olive and goes back to its Palette.</li><li>A Pet can move to the Canvas spot of its blend's color, covering whoever is there. A covered Pet is not wiped out: it is out of play until the Pet on top of it moves or is wiped out.</li><li><b>Clashes</b> on one Pet wipe it out: red-green, orange-blue, yellow-purple, white-black, and 2 whites or 2 blacks.</li></ul>
		<h3>Throwing</h3><ul><li>A Pet with a throwable swatch (a Color Card on it) can throw the top one at another Pet. From your Palette it can only reach the Canvas or your own Palette; from the Canvas, any Pet.</li><li>A Pet on the Canvas whose blend changes moves to its new color's spot, or back to its Palette.</li><li>A <b>Newspaper</b> 📰 blocks a Pet's throw at any Pet, on anyone's turn (never a painter painting a Pet). Every throw takes 4 seconds on the table, whoever holds a Newspaper: that is the time there is to play one. Then the throw lands. A color thrown by a Pet's power takes its 4 seconds too, and can be stopped the same way.</li></ul>
		<h3>Pet Powers (the full game)</h3><p>Turn on the <b>Pet Powers</b> option. A power works while its Pet is the <b>blend</b> on its banner: both swatches, exactly (Saffron needs one orange and one yellow; no banner: always). <b>Quick</b> ⚡ powers go off once, when the Pet becomes that blend (a Pet already that blend goes off as it comes into play: on your Palette at the start, or from your extra Pets); <b>Constant</b> ones last while it is; <b>If/Then</b> ones act each time their cause happens. A power that asks something asks its painter. Some Pets <b>transform</b> into their other side (the cards on them are scrapped). V reads a Pet's powers.</p>
		<h3>Help on the table</h3><ul><li>Pick a card: each ringed swatch shows what its Pet would become: ✓ a Canvas color, 💥 a wipe-out.</li><li>A Pet with a ➜ can move to the Canvas now; pick it and its spot glows (Move here).</li><li>The tag on a Pet on the Canvas says whose it is; each painter's name is in their color.</li><li>The Blend guide (beside the table) shows the blends that reach the Canvas and the clashes.</li></ul>
		<h3>Packs and your Pets</h3><ul><li>Your cards are kept on your <b>account</b>: sign in (the top bar) to open packs, and they are yours on every device.</li><li><b>Every Pet is yours from the start</b>, signed in or not: any of them can join your team. You also get <b>1 free pack</b>.</li><li>A <b>pack</b> costs ${COL.PACK_COST} stars and holds ${COL.PACK_SIZE} cards. Packs are for <b>finishes</b> and extra copies: they never unlock a Pet.</li><li>A card comes <b>Plain</b>, <b>Foil</b>, <b>Holo</b> or (rarely) <b>Polychrome</b>. That is only how it looks: it plays the same.</li><li>In your <b>Collection</b>, an extra copy of a card can be sold for stars (the last copy is kept), and ${COL.FUSE} copies fuse into the next finish. The <b>Gallery</b> shows every card big, with who drew it.</li><li>In <b>Teams</b> you build and name up to ${TEAMS.MAX_TEAMS} teams of 6 Pets, and choose the finish each Pet wears. A saved team is picked in one press when a match starts.</li><li>Stars are won by winning matches, <b>signed in</b>: the server checks the match and pays your account. A guest plays for fun.</li></ul>
		<h3>Controls</h3><p>Tap or click. Keyboard: arrows move, Z picks, X steps back, C passes, V reads a Pet, Enter is the menu. A controller works the same way.</p>
		<p class="muted">Where the rulebook is silent this game chooses: colors next to each other on the wheel (or with white or black) make no Canvas color; a full Palette is covered from the left; the deck is 4 of each rainbow color, 2 white, 2 black, 2 Newspapers; when every deck is empty the match ends after 10 more rounds (most Pets on the Canvas wins). A power's banner and type are the printed card's where the card is made; for the others this game assumes them (shown on each power).</p>`);
	screen('How to Play', [d, btn('Back', 'grey b-back', back)]);
}

// ------------------------------------------------------------------ choosing a team
/** The team picker: a team of 6 Pets (the first 3 start on the Palette, the other 3 are Extra Pets). go(team) when ready. */
function teamPicker(title, go, { back = menu, extra = null, startLabel = 'Start' } = {}) {
	const L = colNow(), mine = new Set(COL.ownedPets(L));   // (owner 2026-12-13: every Pet in the game is every painter's, so none is locked here)
	let team = SV.lastTeam().filter((id) => R.playable(id) && mine.has(id)).slice(0, R.TEAM_SIZE);   // (a Pet no longer in the game, or not owned, drops out of a saved team)
	const grid = h('div', 'rp-picker'), count = h('div', 'rp-banner');
	const draw = () => {
		grid.innerHTML = '';
		for (const p of R.ROSTER) {
			const k = team.indexOf(p.id), m = R.mix(p.c[0], p.c[1]), have = mine.has(p.id);
			const b = petCard({ uid: p.id, id: p.id, name: p.name, by: p.by, colors: p.c.slice(), stacks: [0, 0], color: m.c, hue: m.hex, shade: m.name }, 'sm rp-nav rp-pick' + (k >= 0 ? ' is-sel' : '') + (have ? '' : ' is-locked'), () => {
				if (!have) { sound.play('cancel'); toast(`${p.name} is not yours yet: Pets come in packs`); return; }
				team = k >= 0 ? team.filter((x) => x !== p.id) : team.length < R.TEAM_SIZE ? [...team, p.id] : team;
				draw();
			});
			b.dataset.pet = p.id;
			// (polish step 9: a Pet is picked by its whole card, as the maker printed it; a Pet with no card picture keeps the small drawn card)
			if (cardUrl(p.id, 0)) { b.classList.add('rp-full'); b.style.backgroundImage = `url("${cardUrl(p.id, 0)}")`; }
			b.setAttribute('aria-label', `${p.name} by ${p.by}: ${p.c.map((c) => CN[c]).join(' + ')}, ${m.name}${p.powers ? '. Powers: ' + p.powers.map((x) => x.name).join(', ') : ''}${p.alt ? '. Transforms into ' + p.alt.name : ''}${k >= 0 ? '. Picked, number ' + (k + 1) : ''}${have ? '' : '. Not yours yet: it comes in packs'}`); b.setAttribute('aria-pressed', k >= 0 ? 'true' : 'false');
			if (!have) b.appendChild(h('span', 'rp-lock', '🔒 in packs'));
			if (k >= 0) b.appendChild(h('span', 'rp-order', String(k + 1)));
			if (p.powers) { b.appendChild(h('span', 'rp-bolt', '⚡')); b.title += ' · powers: ' + p.powers.map((x) => x.name).join(', ') + (p.alt ? ' · transforms into ' + p.alt.name : ''); }
			grid.appendChild(b);
		}
		count.textContent = `${team.length} of ${R.TEAM_SIZE} picked · a team is ${R.TEAM_SIZE} Pets: the first 3 start on your Palette, the other 3 wait as Extra Pets${mine.size < R.ROSTER.length ? ` · you own ${mine.size} of ${R.ROSTER.length} Pets` : ''}`;
		startB.disabled = team.length !== R.TEAM_SIZE;
	};
	const startB = btn(startLabel, 'green b-start', () => { if (team.length !== R.TEAM_SIZE) return; SV.saveTeam(team); go(team); });
	const row = h('div', 'rp-row');
	row.append(btn('Random', 'orange b-random', () => { team = R.dealTeam(Math.random, new Set(R.ROSTER.map((p) => p.id).filter((id) => !mine.has(id)))).filter((id) => mine.has(id)); draw(); }), btn('Back', 'grey b-back', back), startB);   // (Random: from the Pets that are yours)
	row.appendChild(btn('Save as a team', 'grey small b-pick-save', () => { if (team.length !== R.TEAM_SIZE) { toast('Pick 6 Pets first'); return; } const t = teamsNow(); if (t.some((x) => x.pets.join() === team.join())) { toast('That team is saved already'); return; } if (t.length >= TEAMS.MAX_TEAMS) { toast('You have ' + TEAMS.MAX_TEAMS + ' teams: drop one in Teams first'); return; } t.push({ name: TEAMS.cleanName('', t.length), pets: team.slice() }); SV.setTeams(t); pushKit(); toast('Saved as ' + t[t.length - 1].name); }));
	if (mine.size < R.ROSTER.length) row.appendChild(btn('Get Pets: Packs', 'grey small b-pick-packs', () => packsScreen(() => teamPicker(title, go, { back, extra, startLabel }))));
	const pickBar = h('div', 'rp-pickbar'); pickBar.append(count, row);   // (stays on screen while the Pets scroll)
	// (the painter's saved teams: one press puts a team's Pets in, the ones that are owned)
	{ const saved = teamsNow(); if (saved.length) { const tr = h('div', 'rp-row rp-teamrow', '<span class="muted">Your teams:</span>'); saved.forEach((tm, i) => { const b = btn(esc(tm.name), 'grey small b-team-' + i + (TEAMS.ready(tm, mine) ? '' : ' is-short'), () => { team = tm.pets.filter((id) => mine.has(id)).slice(0, R.TEAM_SIZE); draw(); if (!TEAMS.ready(tm, mine)) toast(`${tm.name}: ${TEAMS.lacks(tm, mine, (id) => R.petById(id).name)}`); }); b.title = tm.pets.map((id) => R.petById(id).name).join(', '); tr.appendChild(b); }); pickBar.appendChild(tr); } }
	const sc = screen(title, [extra, pickBar, grid]);
	sc.classList.add('rp-pickscreen'); if (extra) sc.classList.add('has-rules');
	draw();
}

// ------------------------------------------------------------------ PACKS (collection.js; owner 2026-12-10)
// THE COLLECTION IS ON THE ACCOUNT (owner, 2026-12-10: "ownership cant be device only everything like that needs to be
// account based"; server/rpcol.mjs). The server opens packs, takes the stars, sells and fuses; this page asks, and
// draws what it was last told (kept with the save, per account, so the menu can be drawn before the server answers).
// A guest has every Pet (Plain), and signs in to open packs (finishes and extra copies).
const signedIn = () => !!(net && net.isLoggedIn() && net.myName());
/** The cards this painter owns: what the account last said (a guest, or an account not heard from yet: a Plain card of every Pet). */
const colNow = () => { const a = signedIn() ? SV.acct() : null; return a && a.user === net.myName() ? COL.clean(a.col) : COL.empty(); };
const showStars = () => { const w = document.getElementById('rp-stars'); if (w) w.textContent = Stars.stars(); };
/** What the server sent is taken in: the book, the wallet, and the teams if the account's are newer. -> did this device learn something. */
function takeAccount(r) {
	if (!r || !signedIn()) return false;
	let changed = false;
	if (r.col) { const was = colNow(); SV.setAcct({ user: net.myName(), col: COL.clean(r.col) }); changed = !COL.same(was, r.col); }
	if (r.wallet) { const was = Stars.stars(); Stars.absorb(r.wallet); if (Stars.stars() !== was) changed = true; showStars(); }
	if (r.kit && r.kit.at > SV.kitAt()) { SV.setKit(r.kit); changed = true; }
	return changed;
}
/** Ask the server something about the collection. -> its answer, or { error }. Never throws. */
async function acctCall(action, body = {}) {
	if (!signedIn()) return { error: 'Sign in to do that: your cards are kept on your account' };
	try { const r = await net.call(action, body); return r && typeof r === 'object' ? r : { error: 'The server did not answer' }; } catch (e) { return { error: 'You seem to be offline: try again' }; }
}
let colSyncing = null, colSyncedAt = 0;
/** Bring this device and the account into step. -> 'changed' (this device learned something) | 'saved' | 'offline' | 'guest'. */
async function syncCollection(force = false) {
	if (!signedIn()) return 'guest';
	if (colSyncing) return colSyncing;
	if (!force && Date.now() - colSyncedAt < 8000) return 'saved';
	colSyncing = (async () => {
		await Stars.sync((a, b) => net.call(a, b)).catch(() => {});   // (stars won on this device reach the account first: the server spends from there)
		const r = await acctCall('rpcol-get');
		if (r.error || !r.col) return 'offline';
		colSyncedAt = Date.now();
		let changed = takeAccount(r);
		if (r.cards && r.cards.length) { changed = true; toast(`A pack you paid for was waiting: ${r.cards.length} cards are in your Collection`); }
		if (SV.kitAt() > ((r.kit && r.kit.at) || 0)) pushKit();   // (teams built here, or as a guest, go to the account)
		return changed ? 'changed' : 'saved';
	})();
	try { return await colSyncing; } finally { colSyncing = null; }
}
/** The saved teams and finishes worn, sent to the account (soon; a burst of changes is one sending). A guest's stay here. */
let kitT = null;
const pushKit = () => { if (!signedIn()) return; clearTimeout(kitT); kitT = setTimeout(async () => { const at = SV.kitAt(); if (!at) return; const r = await acctCall('rpcol-kit', { kit: { teams: teamsNow(), wear: TEAMS.cleanWear(SV.wear(), COL.FINISH_V), fv: COL.FINISH_V, at } }); if (r.kit && r.kit.at > SV.kitAt()) SV.setKit(r.kit); }, 400); };
const packMs = (ms) => Math.round(ms * (window.__rpPackSpeed == null ? 1 : window.__rpPackSpeed));   // (the tests hurry it)
/** A card of the collection, drawn: the maker's card in its finish. o.n: how many are owned; o.form: 1 its second form. */
function cardFace(id, f, o = {}) {
	const p = R.petById(id), d = o.form && p.alt ? p.alt : p, url = cardUrl(id, o.form ? 1 : 0);
	const el = h('div', 'rp-face rp-fin-' + f, url ? '' : petPic(id, p.n, o.form ? 1 : 0, R.mix(d.c[0], d.c[1]).hex));
	if (url) el.style.backgroundImage = `url("${url}")`;
	if (url && f) EDITIONS.attach(el, url, f);   // (Foil, Holo, Polychrome: Micatro's shaders over the card)
	el.dataset.card = COL.keyOf(id, f); el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${d.name}, ${COL.FINISHES[f]}`);
	return el;
}
/**
 * Packs: 100 stars, 3 cards. The pack is opened HERE (bought, rolled and saved at once, so nothing is lost if the page
 * is closed), and then shown: it shakes, bursts in paint, and its 3 cards lie face down to be turned over one by one.
 */
function packsScreen(back = menu) {
	M = null; sel = null; mood('menu');
	let busy = false;
	const stage = h('div', 'rp-packstage'), info = h('div', 'rp-credit rp-packinfo'), row = h('div', 'rp-row rp-packrow');
	const draw = () => {
		const L = colNow(), free = COL.freePack(L), pr = COL.progress(L, R.ROSTER), stars = Stars.stars();
		stage.innerHTML = ''; stage.className = 'rp-packstage';
		const pack = h('div', 'rp-pack', `<span class="rp-pack-top"></span><span class="rp-pack-name"><span class="r1">Rain</span><span class="r2">bow</span><br><span class="r4">P</span><span class="r5">e</span><span class="r6">ts</span></span><span class="rp-pack-say">${COL.PACK_SIZE} cards</span><span class="rp-pack-bot"></span>`);
		pack.setAttribute('role', 'img'); pack.setAttribute('aria-label', 'A pack of ' + COL.PACK_SIZE + ' Rainbow Pets cards');
		stage.appendChild(pack);
		info.innerHTML = `A pack holds <b>${COL.PACK_SIZE} cards</b>. Each is a Pet, <b>Plain</b>, <b>Foil</b>, <b>Holo</b> or (rarely) <b>Polychrome</b>. Every Pet is yours to play already: a pack is for its finishes.<br><span class="muted">You own ${pr.cards} of ${pr.ofCards} cards · ${COL.packsOpened(L)} packs opened</span>`;
		row.innerHTML = '';
		const ob = btn(free ? 'Open your free pack' : `Open a pack · ${COL.PACK_COST} ★`, 'green b-pack-open', () => open());
		if (!signedIn()) { ob.disabled = true; ob.title = 'Sign in first'; }
		else if (!free && stars < COL.PACK_COST) { ob.disabled = true; ob.title = 'Win matches to earn stars'; }
		row.append(ob, btn('Back', 'grey b-back', back));
		if (!signedIn()) row.appendChild(h('div', 'rp-banner rp-pack-need rp-signin', 'Sign in (the top bar) to open packs: your cards are kept on your account, so they are yours on every device. Your first pack is free.'));
		else if (!free && stars < COL.PACK_COST) row.appendChild(h('div', 'rp-banner rp-pack-need', `You have ${stars} ★: a pack is ${COL.PACK_COST}. Win matches to earn more.`));
		const w = document.getElementById('rp-stars'); if (w) w.textContent = stars;
	};
	const open = async () => {
		if (busy) return;
		if (!signedIn()) { sound.play('cancel'); toast('Sign in to open packs'); return; }
		busy = true; row.innerHTML = '';
		const L = colNow(), free = COL.freePack(L), before = COL.counts(L), had = new Set(COL.ownedPets(L)), t0 = Date.now();
		stage.classList.add('is-shaking'); psfx('gather', { c: 'Y' }); speak('Opening a pack');
		// THE SERVER OPENS IT: it takes the stars from the account and rolls the cards. (Stars won on this device go up first.)
		if (!free) await Stars.sync((a, b) => net.call(a, b)).catch(() => {});
		const r = await acctCall('rpcol-open', free ? { free: true } : {});
		if (r.error || !r.cards) { busy = false; stage.classList.remove('is-shaking'); sound.play('cancel'); toast(r.error || 'The pack could not be opened'); if (r.wallet || r.col) takeAccount(r); else await syncCollection(true); if (stage.isConnected) draw(); return; }
		const cards = r.cards;
		takeAccount(r);   // (the cards are on the account from here, whatever happens to this page)
		showStars();
		const seen = new Set();
		const news = cards.map((c) => { const k = COL.keyOf(c.id, c.f), tag = !had.has(c.id) && !seen.has(c.id) ? 'new' : !before[k] && !seen.has(k) ? 'finish' : ''; seen.add(c.id); seen.add(k); return tag; });
		const pack = stage.querySelector('.rp-pack'); if (!pack || !stage.isConnected) { busy = false; return; }
		const pr = pack.getBoundingClientRect(), at = { x: pr.left + pr.width / 2, y: pr.top + pr.height / 2 };
		setTimeout(() => {
			if (!stage.isConnected) return;
			psfx('wipe'); ['R', 'Y', 'B', 'G', 'P', 'O'].forEach((c, i) => inkSplat(at.x + Math.cos(i) * 60, at.y + Math.sin(i * 1.7) * 70, CH[c], 70, { drops: 14, power: 1.5 }));
			stage.classList.remove('is-shaking'); stage.classList.add('is-open'); stage.innerHTML = '';
			const fan = h('div', 'rp-packfan'); let turned = 0;
			const done = () => {
				busy = false; row.innerHTML = '';
				const L2 = colNow(), again = btn(`Open another · ${COL.PACK_COST} ★`, 'green b-pack-open', () => { draw(); open(); });
				if (Stars.stars() < COL.PACK_COST) again.disabled = true;
				row.append(again, btn('Done', 'grey b-pack-done', () => { draw(); focusEl('.b-pack-open'); }), btn('Back', 'grey b-back', back));
				const p2 = COL.progress(L2, R.ROSTER); info.innerHTML = `<span class="muted">You own ${p2.cards} of ${p2.ofCards} cards · ${Stars.stars()} ★ left</span>`;
				if (padUsed) focusEl('.b-pack-done');
			};
			cards.forEach((c, i) => {
				const p = R.petById(c.id), b = h('button', 'rp-packcard rp-nav'); b.type = 'button'; b.dataset.i = i; b.dataset.card = COL.keyOf(c.id, c.f);
				b.style.setProperty('--i', i); b.style.setProperty('--tilt', ((i - 1) * 5) + 'deg');
				b.setAttribute('aria-label', 'A card, face down: turn it over');
				const inner = h('span', 'rp-packcard-in'), backF = h('span', 'rp-packcard-back'), front = h('span', 'rp-packcard-front');
				backF.style.backgroundImage = `url("${colorUrl('back')}")`;
				front.appendChild(cardFace(c.id, c.f));
				inner.append(backF, front); b.appendChild(inner);
				b.appendChild(h('span', 'rp-packcard-name', `<b>${esc(p.name)}</b><small class="rp-fin-name f${c.f}">${COL.FINISHES[c.f]}</small>${news[i] === 'new' ? '<i class="rp-badge new">NEW PET!</i>' : news[i] === 'finish' ? '<i class="rp-badge">new finish</i>' : ''}`));
				b.addEventListener('click', () => {
					if (b.classList.contains('is-up')) return;
					b.classList.add('is-up', 'f' + c.f); if (news[i]) b.classList.add('is-new'); turned++;
					b.setAttribute('aria-label', `${p.name}, ${COL.FINISHES[c.f]}${news[i] === 'new' ? ', a new Pet' : news[i] === 'finish' ? ', a new finish' : ''}`);
					speak(b.getAttribute('aria-label'));
					const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
					psfx('pop'); sound.play('cardSlide1');
					if (c.f === 1) { psfx('sparkle'); inkBurst(x, y, '#dfe9ff', { n: 16, power: 0.8, up: 0.6 }); }   // (Foil: a cold sparkle)
					if (c.f === 2) { psfx('sparkle', { pitch: 1.15 }); inkBurst(x, y, '#ff8fb0', { n: 20, power: 1, up: 0.7 }); inkBurst(x, y, '#8cc4ff', { n: 14, power: 0.9, up: 0.6 }); }   // (Holo: red and blue)
					if (c.f === 3) { psfx('sparkle', { pitch: 1.3 }); psfx('splat', { c: 'P' }); R.WHEEL.forEach((col, j) => inkSplat(x + Math.cos(j) * r.width * 0.7, y + Math.sin(j) * r.height * 0.5, CH[col], r.width * 0.5, { drops: 12, power: 1.4 })); }
					else if (news[i] === 'new') inkSplat(x, y, R.mix(p.c[0], p.c[1]).hex || '#ffd23f', r.width * 0.8, { drops: 14 });
					if (turned === cards.length) setTimeout(done, packMs(500));
				});
				fan.appendChild(b);
			});
			stage.appendChild(fan);
			row.appendChild(btn('Turn them all over', 'blue b-pack-all', () => { fan.querySelectorAll('.rp-packcard:not(.is-up)').forEach((b, j) => setTimeout(() => b.click(), packMs(j * 260))); }));
			info.innerHTML = '<span class="muted">Turn each card over.</span>';
			if (padUsed) focusEl('.rp-packcard');
		}, Math.max(0, packMs(900) - (Date.now() - t0)));   // (it shook while the server answered: that time counts)
	};
	screen('Packs', [stage, info, row]);
	draw();
}

// ------------------------------------------------------------------ THE COLLECTION (collection.js; owner 2026-12-10)
const TYPE_SAY = { quick: 'Quick', constant: 'Constant', ifthen: 'If/Then' };
const bannerWords = (b) => (!b ? 'always on' : b.length === 1 ? CN[b] : `${R.BLEND[b] || b} (${b[0] === b[1] ? '2 ' + CN[b[0]] : CN[b[0]] + ' + ' + CN[b[1]]})`);
/** A Pet's card in words: who drew it, its swatches and blend, its powers. d: the Pet's data, or its second form's. */
function petWords(p, d) {
	const m = R.mix(d.c[0], d.c[1]);
	return `<div class="muted">by ${esc(p.by)}</div><div>${d.c.map((c) => dot(c) + ' ' + CN[c]).join(' + ')} = <b>${esc(m.name || '?')}</b></div>`
		+ (d.powers || []).map((x) => `<div class="rp-power"><b>${esc(x.name)}</b> <span class="muted">${TYPE_SAY[x.type] || ''} · ${esc(bannerWords(x.banner))}</span><div>${esc(x.text)}</div></div>`).join('')
		+ (d.blurb ? `<div class="muted rp-blurb">${esc(d.blurb)}</div>` : '');
}
/**
 * The Collection: the 12 Pets, each with the finishes owned of it and how many. A Pet not owned yet is a shape in grey.
 * A Pet opens its card: its finishes, an extra copy sold for stars, 3 copies fused into the next finish.
 */
function collectionScreen(back = menu) {
	M = null; sel = null; mood('menu');
	let show = 'all';
	const grid = h('div', 'rp-colgrid'), head = h('div', 'rp-colhead'), tabs = h('div', 'rp-row rp-chooser rp-coltabs');
	const draw = () => {
		const L = colNow(), n = COL.counts(L), pr = COL.progress(L, R.ROSTER);
		head.innerHTML = `<div class="rp-colbar" role="img" aria-label="${pr.cards} of ${pr.ofCards} cards"><i style="width:${(pr.cards / pr.ofCards * 100).toFixed(1)}%"></i></div><div><b>${pr.pets} of ${pr.ofPets} Pets</b> · ${pr.cards} of ${pr.ofCards} cards · ${Object.values(n).reduce((a, v) => a + v, 0)} cards in all</div>`;
		tabs.innerHTML = '';
		for (const [k, label] of [['all', 'All'], ['mine', 'Mine'], ['missing', 'Not yet']]) { const b = btn(label, (show === k ? 'red on' : 'grey') + ' small b-col-' + k, () => { show = k; draw(); focusEl('.b-col-' + k); }); b.setAttribute('aria-pressed', show === k ? 'true' : 'false'); tabs.appendChild(b); }
		grid.innerHTML = '';
		for (const p of R.ROSTER) {
			const fins = COL.finishesOf(L, p.id), have = fins.length > 0;
			if ((show === 'mine' && !have) || (show === 'missing' && have)) continue;
			const b = h('button', 'rp-coltile rp-nav' + (have ? '' : ' is-missing')); b.type = 'button'; b.dataset.pet = p.id;
			b.appendChild(cardFace(p.id, have ? fins[fins.length - 1] : 0));
			const pips = h('span', 'rp-pips'); for (const f of COL.FIN_IDS) { const k = n[COL.keyOf(p.id, f)] || 0; pips.appendChild(h('span', 'rp-pip f' + f + (k ? ' on' : ''), k ? '×' + k : '')); }
			b.append(h('span', 'rp-coltile-name', esc(have ? p.name : '???')), pips);
			if (have && COL.FIN_IDS.some((f) => COL.canFuse(L, p.id, f))) b.appendChild(h('i', 'rp-badge', 'fuse!'));
			b.setAttribute('aria-label', have ? `${p.name}: ${COL.FIN_IDS.filter((f) => n[COL.keyOf(p.id, f)]).map((f) => n[COL.keyOf(p.id, f)] + ' ' + COL.FINISHES[f]).join(', ')}` : 'A Pet you do not own yet: it comes in packs');
			b.addEventListener('click', () => { sound.play('button'); if (have) cardDetail(p.id, draw); else { toast('That Pet is not yours yet: it comes in packs'); } });
			grid.appendChild(b);
		}
		if (!grid.children.length) grid.appendChild(h('div', 'muted', show === 'missing' ? 'You own every Pet!' : 'Nothing here yet.'));
		const w = document.getElementById('rp-stars'); if (w) w.textContent = Stars.stars();
	};
	const guestNote = signedIn() ? null : h('div', 'rp-banner rp-signin', 'Every Pet is yours to play, as a Plain card. Sign in (the top bar) to open packs for Foil, Holo and Polychrome finishes: your cards are kept on your account.');
	syncCollection().then((r) => { if (r === 'changed' && grid.isConnected) draw(); });
	screen('Collection', [guestNote, head, tabs, grid, h('div', 'rp-row', ''), (() => { const r = h('div', 'rp-row'); r.append(btn('Packs', 'orange b-col-packs', () => packsScreen(() => collectionScreen(back))), btn('Back', 'grey b-back', back)); return r; })()]);
	draw();
}
/** One Pet's cards: the finishes owned, an extra sold, 3 fused. One window: its questions are asked inside it. */
function cardDetail(id, after) {
	const old = document.querySelector('.rp-detail-bg'); if (old) old.remove();
	const p = R.petById(id), bgEl = h('div', 'rp-modal-bg rp-detail-bg'), m = h('div', 'rp-panel rp-modal rp-detail');
	m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', p.name + ': your cards');
	let fin = Math.max(0, ...COL.finishesOf(colNow(), id)), form = 0, ask = null, born = false;
	const close = () => { bgEl.remove(); if (after) after(); focusEl(`.rp-coltile[data-pet="${id}"]`); };
	const draw = () => {
		const L = colNow(), n = COL.counts(L), d = form && p.alt ? p.alt : p;
		if (!COL.count(L, id, fin)) fin = Math.max(0, ...COL.finishesOf(L, id));
		m.innerHTML = '';
		const left = h('div', 'rp-detail-card'), right = h('div', 'rp-detail-say');
		const face = cardFace(id, fin, { form }); if (born) { face.classList.add('is-born'); born = false; }
		left.appendChild(face);
		if (p.alt) left.appendChild(btn(form ? `Show ${esc(p.name)}` : `Turn over: ${esc(p.alt.name)}`, 'grey small b-flip', () => { form = form ? 0 : 1; draw(); focusEl('.b-flip'); }));
		right.appendChild(h('h3', '', esc(d.name) + (form ? ` <small class="muted">(${esc(p.name)}, transformed)</small>` : '')));
		right.appendChild(h('div', 'rp-detail-words', petWords(p, d)));
		if (ask) {
			const q = h('div', 'rp-detail-ask'); q.setAttribute('role', 'alert');
			q.appendChild(h('div', '', ask.kind === 'sell' ? `Sell 1 extra <b>${COL.FINISHES[ask.f]} ${esc(p.name)}</b> for <b>${COL.SELL[ask.f]} ★</b>? You keep ${n[COL.keyOf(id, ask.f)] - 1}.` : `Fuse <b>${COL.FUSE} ${COL.FINISHES[ask.f]} ${esc(p.name)}</b> into <b>1 ${COL.FINISHES[ask.f + 1]} ${esc(p.name)}</b>? The ${COL.FUSE} are used up.`));
			const r = h('div', 'rp-row');
			r.append(btn(ask.kind === 'sell' ? `Sell for ${COL.SELL[ask.f]} ★` : 'Fuse them', 'green b-ask-yes', () => { const a = ask; ask = null; if (a.kind === 'sell') doSell(a.f); else doFuse(a.f); }), btn('Keep them', 'grey b-ask-no', () => { ask = null; draw(); focusFirst(bgEl); }));
			q.appendChild(r); right.appendChild(q);
		} else {
			const list = h('div', 'rp-finlist');
			for (const f of COL.FIN_IDS) {
				const k = n[COL.keyOf(id, f)] || 0, row = h('div', 'rp-finrow' + (k ? '' : ' is-none') + (f === fin ? ' is-shown' : ''));
				const pick = h('button', 'rp-finpick rp-nav f' + f); pick.type = 'button'; pick.disabled = !k; pick.dataset.f = f;
				pick.innerHTML = `<span class="rp-fin-name f${f}">${COL.FINISHES[f]}</span><b>${k ? '×' + k : 'none yet'}</b>`;
				pick.setAttribute('aria-label', `${COL.FINISHES[f]}: ${k ? k + ' owned' : 'none yet'}${f === fin ? ', shown' : ''}`); pick.setAttribute('aria-pressed', f === fin ? 'true' : 'false');
				pick.addEventListener('click', () => { sound.play('button'); fin = f; draw(); focusEl(`.rp-finpick[data-f="${f}"]`); });
				row.appendChild(pick);
				if (COL.canSell(L, id, f)) row.appendChild(btn(`Sell 1 · ${COL.SELL[f]} ★`, 'grey small b-sell b-sell-' + f, () => { ask = { kind: 'sell', f }; draw(); focusEl('.b-ask-no'); }));
				if (COL.canFuse(L, id, f)) row.appendChild(btn(`Fuse ${COL.FUSE} → ${COL.FINISHES[f + 1]}`, 'orange small b-fuse b-fuse-' + f, () => { ask = { kind: 'fuse', f }; draw(); focusEl('.b-ask-no'); }));
				else if (f < 2 && k && k < COL.FUSE) row.appendChild(h('span', 'muted rp-fin-note', `${COL.FUSE - k} more to fuse`));
				list.appendChild(row);
			}
			right.appendChild(list);
			right.appendChild(h('div', 'muted rp-detail-note', `An extra copy can be sold (the last one of a card is kept). ${COL.FUSE} copies fuse into the next finish. A finish is only how a card looks.`));
		}
		const foot = h('div', 'rp-row'); foot.appendChild(btn('Done', 'green b-detail-done', close));
		m.append(left, right, foot);
	};
	let waiting = false;
	const doSell = async (f) => {
		if (waiting) return; waiting = true;
		const r = await acctCall('rpcol-sell', { id, f }); waiting = false;
		if (r.error || !r.col) { sound.play('cancel'); toast(r.error || 'It could not be sold'); await syncCollection(true); draw(); return; }
		takeAccount(r);
		sound.play('coin3'); psfx('pop'); toast(`+${r.got} ★`); speak(`Sold for ${r.got} stars`);
		showStars();
		draw(); focusFirst(bgEl);
	};
	const doFuse = async (f) => {
		if (waiting) return; waiting = true;
		const r = await acctCall('rpcol-fuse', { id, f }); waiting = false;
		if (r.error || !r.col) { sound.play('cancel'); toast(r.error || 'They could not be fused'); await syncCollection(true); draw(); return; }
		takeAccount(r); fin = f + 1; born = true;
		draw();
		const fr = m.querySelector('.rp-face').getBoundingClientRect(), x = fr.left + fr.width / 2, y = fr.top + fr.height / 2;
		psfx('squelch'); psfx('sparkle', { pitch: f ? 1.3 : 1 }); (f ? R.WHEEL : ['W', 'B', 'W']).forEach((c, j) => inkSplat(x + Math.cos(j * 1.1) * fr.width * 0.5, y + Math.sin(j * 1.1) * fr.height * 0.4, CH[c], fr.width * 0.45, { drops: 12, power: 1.3 }));
		toast(`${COL.FINISHES[f + 1]} ${p.name}!`); speak(`Fused into 1 ${COL.FINISHES[f + 1]} ${p.name}`);
		focusFirst(bgEl);
	};
	draw();
	bgEl.appendChild(m); document.body.appendChild(bgEl);
	bgEl.addEventListener('click', (e) => { if (e.target === bgEl) close(); });
	focusFirst(bgEl);
}

// ------------------------------------------------------------------ TEAMS: the deckbuilder (teams.js; owner 2026-12-10)
const teamsNow = () => TEAMS.cleanTeams(SV.teams(), (id) => R.playable(id));
/** The finish a Pet of mine wears: the one chosen, if owned; else the best owned. */
const wearNow = (id) => TEAMS.wearOf(TEAMS.cleanWear(SV.wear(), COL.FINISH_V), id, COL.finishesOf(colNow(), id));
/** Teams: the saved teams, each as its 6 cards; make one, change one, drop one. */
function teamsScreen(back = menu) {
	M = null; sel = null; mood('menu');
	const list = h('div', 'rp-teamlist');
	const draw = () => {
		const teams = teamsNow(), mine = new Set(COL.ownedPets(colNow()));
		list.innerHTML = '';
		if (!teams.length) list.appendChild(h('div', 'rp-panel rp-team-none', 'No team saved yet. A team is <b>6 Pets</b>: the first 3 start on your Palette, the other 3 wait as Extra Pets. Build one, and pick it in a press when a match starts.'));
		teams.forEach((tm, i) => {
			const lack = TEAMS.lacks(tm, mine, (id) => R.petById(id).name);
			const box = h('div', 'rp-panel rp-teamcard' + (lack ? ' is-short' : '')); box.dataset.team = i;
			box.appendChild(h('div', 'rp-teamcard-head', `<b>${esc(tm.name)}</b><span class="${lack ? 'rp-team-lack' : 'rp-team-ok'}">${lack ? esc(lack) : '✓ ready'}</span>`));
			const row = h('div', 'rp-teamcard-pets');
			for (let k = 0; k < TEAMS.SIZE; k++) { const id = tm.pets[k]; const slot = h('div', 'rp-teamslot' + (k < 3 ? ' pal' : '') + (id && !mine.has(id) ? ' is-missing' : '')); if (id) slot.appendChild(cardFace(id, wearNow(id))); else slot.appendChild(h('span', 'rp-teamslot-empty', '+')); row.appendChild(slot); }
			box.appendChild(row);
			const acts = h('div', 'rp-row');
			acts.append(btn('Change', 'blue small b-team-edit b-team-edit-' + i, () => teamBuilder(i, () => teamsScreen(back))), btn('Drop', 'grey small b-team-drop b-team-drop-' + i, () => askDrop(i)));
			box.appendChild(acts); list.appendChild(box);
		});
		newB.disabled = teams.length >= TEAMS.MAX_TEAMS; newB.title = newB.disabled ? 'You have ' + TEAMS.MAX_TEAMS + ' teams: drop one first' : '';
	};
	const askDrop = (i) => {
		const tm = teamsNow()[i]; if (!tm) return;
		const bgEl = h('div', 'rp-modal-bg'), m = h('div', 'rp-panel rp-modal'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Drop a team');
		m.append(h('h3', '', 'Drop this team?'), h('div', '', `<b>${esc(tm.name)}</b> will be forgotten. Your Pets and cards are not touched.`));
		const r = h('div', 'rp-row'); r.append(btn('Drop it', 'red b-drop-yes', () => { const t = teamsNow(); t.splice(i, 1); SV.setTeams(t); pushKit(); bgEl.remove(); draw(); focusFirst(); }), btn('Keep it', 'grey b-drop-no', () => { bgEl.remove(); focusEl('.b-team-drop-' + i); }));
		m.appendChild(r); bgEl.appendChild(m); document.body.appendChild(bgEl); focusFirst(bgEl); if (padUsed) focusEl('.b-drop-no');
	};
	const newB = btn('New team', 'green b-team-new', () => { const t = teamsNow(); if (t.length >= TEAMS.MAX_TEAMS) return; t.push({ name: TEAMS.cleanName('', t.length), pets: [] }); SV.setTeams(t); teamBuilder(t.length - 1, () => teamsScreen(back)); });
	const row = h('div', 'rp-row'); row.append(newB, btn('Back', 'grey b-back', back));
	screen('Teams', [h('div', 'rp-credit', `Up to ${TEAMS.MAX_TEAMS} teams. When a match starts, a saved team is picked in one press.`), list, row]);
	draw();
}
/** The builder: a team's 6 places and the Pets that are mine. Every change is kept at once. */
function teamBuilder(i, back) {
	M = null; sel = null;
	const slots = h('div', 'rp-build-slots'), pool = h('div', 'rp-build-pool'), say = h('div', 'rp-banner rp-build-say'), nameIn = h('input', 'rp-build-name');
	nameIn.type = 'text'; nameIn.maxLength = TEAMS.NAME_MAX; nameIn.setAttribute('aria-label', 'The name of this team'); nameIn.spellcheck = false; nameIn.autocomplete = 'off';
	const get = () => teamsNow()[i] || { name: TEAMS.cleanName('', i), pets: [] };
	const put = (tm) => { const t = teamsNow(); t[i] = tm; SV.setTeams(t); pushKit(); };
	nameIn.value = get().name;
	nameIn.addEventListener('input', () => { put({ ...get(), name: TEAMS.cleanName(nameIn.value, i) }); });
	nameIn.addEventListener('blur', () => { nameIn.value = get().name; });
	nameIn.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') nameIn.blur(); });
	const draw = (focus) => {
		const tm = get(), L = colNow(), mine = new Set(COL.ownedPets(L));
		slots.innerHTML = '';
		for (let k = 0; k < TEAMS.SIZE; k++) {
			const id = tm.pets[k], slot = h('div', 'rp-build-slot' + (k < 3 ? ' pal' : '') + (id ? '' : ' is-empty')); slot.dataset.k = k;
			slot.appendChild(h('span', 'rp-build-where', k < 3 ? 'Palette ' + (k + 1) : 'Extra ' + (k - 2)));
			if (!id) { slot.appendChild(h('span', 'rp-teamslot-empty', '+')); slots.appendChild(slot); continue; }
			const p = R.petById(id), fins = COL.finishesOf(L, id), f = wearNow(id), face = cardFace(id, f);
			if (!mine.has(id)) slot.classList.add('is-missing');
			slot.dataset.pet = id; slot.append(face, h('span', 'rp-build-name-of', esc(p.name)));
			const acts = h('div', 'rp-build-acts');
			const mv = (dir, label, say2) => { const b = btn(label, 'grey small b-mv b-mv-' + (dir < 0 ? 'l' : 'r'), () => { put(TEAMS.move(get(), id, dir)); draw(`.rp-build-slot[data-pet="${id}"] .b-mv-${dir < 0 ? 'l' : 'r'}`); }); b.disabled = dir < 0 ? k === 0 : k === tm.pets.length - 1; b.setAttribute('aria-label', `Move ${p.name} ${say2}`); return b; };
			acts.append(mv(-1, '◀', 'toward the front'), mv(1, '▶', 'toward the back'));
			if (fins.length > 1) { const fb = btn(COL.FINISHES[f], 'grey small b-wear f' + f, () => { SV.setWear({ ...TEAMS.cleanWear(SV.wear(), COL.FINISH_V), [id]: TEAMS.nextWear(f, fins) }); pushKit(); draw(`.rp-build-slot[data-pet="${id}"] .b-wear`); }); fb.setAttribute('aria-label', `${p.name} wears ${COL.FINISHES[f]}: change her finish`); acts.appendChild(fb); }
			const out = btn('✕', 'red small b-out', () => { put(TEAMS.remove(get(), id)); draw(`.rp-build-add[data-pet="${id}"]`); }); out.setAttribute('aria-label', `Take ${p.name} out of the team`);
			acts.appendChild(out); slot.appendChild(acts); slots.appendChild(slot);
		}
		pool.innerHTML = '';
		for (const p of R.ROSTER) {
			if (tm.pets.includes(p.id)) continue;
			const have = mine.has(p.id), b = h('button', 'rp-build-add rp-nav' + (have ? '' : ' is-missing')); b.type = 'button'; b.dataset.pet = p.id;
			b.append(cardFace(p.id, have ? wearNow(p.id) : 0), h('span', 'rp-build-name-of', esc(have ? p.name : '???')));
			b.setAttribute('aria-label', have ? `Add ${p.name} to the team: ${p.c.map((c) => CN[c]).join(' + ')}, ${R.mix(p.c[0], p.c[1]).name}` : 'A Pet you do not own yet: it comes in packs');
			b.addEventListener('click', () => { if (!have) { sound.play('cancel'); toast('That Pet is not yours yet: it comes in packs'); return; } if (get().pets.length >= TEAMS.SIZE) { sound.play('cancel'); toast('The team is full: take a Pet out first'); return; } sound.play('cardSlide1'); psfx('plop'); put(TEAMS.add(get(), p.id)); draw(`.rp-build-slot[data-pet="${p.id}"] .b-out`); });
			pool.appendChild(b);
		}
		if (!pool.children.length) pool.appendChild(h('div', 'muted', 'Every Pet is in the team.'));
		// what the team is, said: who can go to the Canvas as she is, and the blends of the rest
		const lack = TEAMS.lacks(tm, mine, (id) => R.petById(id).name), goes = tm.pets.map((id) => R.petById(id)).filter((p) => R.mix(p.c[0], p.c[1]).cs.length);
		say.className = 'rp-banner rp-build-say' + (lack ? ' is-short' : ' is-ready');
		say.innerHTML = (lack ? `<b>${esc(lack)}</b>` : '<b>✓ Ready to play</b>') + (tm.pets.length ? ` · ${goes.length ? goes.map((p) => esc(p.name)).join(', ') + (goes.length > 1 ? ' can' : ' can') + ' go to the Canvas as ' + (goes.length > 1 ? 'they are' : 'she is') : 'no Pet can go to the Canvas unpainted'} · blends: ${tm.pets.map((id) => { const p = R.petById(id); return dot(p.c[0]) + dot(p.c[1]); }).join(' ')}` : '');
		if (focus && padUsed) focusEl(focus);
	};
	const row = h('div', 'rp-row'); row.append(btn('Done', 'green b-build-done', back), btn('Packs', 'orange small b-build-packs', () => packsScreen(() => teamBuilder(i, back))));
	const top2 = h('div', 'rp-build-top'); top2.append(h('label', 'rp-build-label', 'Team name'), nameIn);
	const sc = screen('Build a team', [top2, say, slots, h('h3', 'rp-gal-h', 'Your Pets'), pool, row]);
	sc.classList.add('rp-buildscreen');
	draw();
}

// ------------------------------------------------------------------ THE GALLERY: every card in the game, big
/** Everything there is to look at: each Pet's card and its second form, the Color Cards, the mats. */
function galleryItems() {
	const out = [];
	for (const p of R.ROSTER) { out.push({ kind: 'pet', id: p.id, form: 0, name: p.name, by: p.by, url: cardUrl(p.id, 0), p, d: p }); if (p.alt) out.push({ kind: 'pet', id: p.id, form: 1, name: p.alt.name, by: p.by, url: cardUrl(p.id, 1), p, d: p.alt, of: p.name }); }
	for (const c of [...R.WHEEL, 'W', 'K']) out.push({ kind: 'color', id: 'c' + c, name: CN[c][0].toUpperCase() + CN[c].slice(1) + ' card', url: colorUrl(c), say: `A Color Card: paint a swatch ${CN[c]} with it. Its shape is the ${SWATCH_SHAPE_NAME[c]}.` });
	out.push({ kind: 'color', id: 'cN', name: 'Newspaper', url: colorUrl('N'), say: 'Played on any painter\'s turn onto a Pet about to be splatted: the throw is stopped.' });
	out.push({ kind: 'color', id: 'cback', name: 'The back of a card', url: colorUrl('back'), say: 'Every card of the game has this back.' });
	out.push({ kind: 'mat', id: 'mcanvas', name: 'The Canvas mat', url: matUrl('canvas_mat'), say: 'The Canvas: 6 spots round the color wheel, opposites across.' });
	out.push({ kind: 'mat', id: 'mpalette', name: 'The Palette mat', url: matUrl('palette_mat'), say: 'A painter\'s Palette: 3 spots for the Pets in play.' });
	return out.filter((x) => x.url);
}
function galleryScreen(back = menu) {
	M = null; sel = null; mood('menu');
	const items = galleryItems(), wrap = h('div', 'rp-gallery');
	const sect = (title, kind) => {
		const list = items.filter((x) => x.kind === kind); if (!list.length) return;
		wrap.appendChild(h('h3', 'rp-gal-h', `${esc(title)} <small class="muted">${list.length}</small>`));
		const g = h('div', 'rp-galgrid ' + kind);
		for (const it of list) {
			const b = h('button', 'rp-galtile rp-nav ' + kind); b.type = 'button'; b.dataset.item = it.id + (it.form ? ':2' : '');
			b.innerHTML = `<img src="${it.url}" alt="" loading="lazy" draggable="false"><span class="rp-galtile-name">${esc(it.name)}</span>${it.by ? `<small class="muted">by ${esc(it.by)}</small>` : ''}`;
			b.setAttribute('aria-label', it.name + (it.by ? ', drawn by ' + it.by : '') + ': look at it big');
			b.addEventListener('click', () => { sound.play('button'); galleryView(items, items.indexOf(it)); });
			g.appendChild(b);
		}
		wrap.appendChild(g);
	};
	sect('The Pets', 'pet'); sect('The Color Cards', 'color'); sect('The mats', 'mat');
	screen('Gallery', [h('div', 'rp-credit', 'Every card of the game, to look at. Every Pet was drawn by a young artist, named with it. The game is by <b>Daniel Espinoza</b>.'), wrap, btn('Back', 'grey b-back', back)]);
}
/** One thing of the Gallery, as big as the screen lets it be, with who drew it; Next and Before walk through them all. */
function galleryView(items, at) {
	const old = document.querySelector('.rp-view-bg'); if (old) old.remove();
	const bgEl = h('div', 'rp-modal-bg rp-view-bg'), m = h('div', 'rp-view');
	m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
	const draw = (focus) => {
		const it = items[at];
		m.setAttribute('aria-label', it.name); m.dataset.item = it.id + (it.form ? ':2' : ''); m.className = 'rp-view ' + it.kind;
		m.innerHTML = '';
		const img = h('img', 'rp-view-img'); img.src = it.url; img.alt = it.name; img.draggable = false;
		const say = h('div', 'rp-panel rp-view-say', `<h3>${esc(it.name)}${it.of ? ` <small class="muted">(${esc(it.of)}, transformed)</small>` : ''}</h3>` + (it.kind === 'pet' ? petWords(it.p, it.d) : `<div>${esc(it.say)}</div>`) + `<div class="muted rp-view-n">${at + 1} of ${items.length}</div>`);
		const row = h('div', 'rp-row rp-view-row');
		row.append(btn('◀ Before', 'grey b-view-prev', () => { at = (at - 1 + items.length) % items.length; draw('.b-view-prev'); }), btn('Next ▶', 'blue b-view-next', () => { at = (at + 1) % items.length; draw('.b-view-next'); }), btn('Close', 'green b-view-close', () => { bgEl.remove(); focusEl(`.rp-galtile[data-item="${items[at].id + (items[at].form ? ':2' : '')}"]`); }));
		say.appendChild(row);
		m.append(img, say);
		speak(it.name + (it.by ? ', by ' + it.by : ''));
		if (focus && padUsed) focusEl(focus);
	};
	draw();
	bgEl.appendChild(m); document.body.appendChild(bgEl);
	bgEl.addEventListener('click', (e) => { if (e.target === bgEl) bgEl.remove(); });
	// (a finger swipes through them)
	let sx = null; bgEl.addEventListener('pointerdown', (e) => { sx = e.clientX; }); bgEl.addEventListener('pointerup', (e) => { if (sx != null && Math.abs(e.clientX - sx) > 60 && !e.target.closest('.btn')) { at = (at + (e.clientX < sx ? 1 : -1) + items.length) % items.length; draw(); } sx = null; });
	focusFirst(bgEl); if (padUsed) focusEl('.b-view-next');
}

// ------------------------------------------------------------------ Quick Match
const quick = { rivals: 1, level: 'normal', opts: {} };   // (rivals: 1 to 3, or 'tag': you and a computer partner against 2)
function optionsBox(o) {
	const box = h('div', 'rp-row rp-chooser');
	for (const k of R.OPTION_KEYS) {
		const b = btn(`<span class="rp-opt">${esc(R.OPTIONS[k].name)}<small>${esc(R.OPTIONS[k].say)}</small></span>`, 'grey small b-opt-' + k + (o[k] ? ' on' : ''), () => { o[k] = !o[k]; b.classList.toggle('on', !!o[k]); });
		box.appendChild(b);
	}
	return box;
}
function quickSetup() {
	const box = h('div', 'rp-panel');
	const rivals = h('div', 'rp-row rp-chooser'), lv = h('div', 'rp-row rp-chooser');
	const pick = (row, vals, cur, set, label) => { row.innerHTML = ''; row.appendChild(h('span', '', label)); for (const [v, t] of vals) { const b = btn(t, 'grey small' + (cur() === v ? ' on' : ''), () => { set(v); pick(row, vals, cur, set, label); }); row.appendChild(b); } };
	pick(rivals, [[1, '1 Rival'], [2, '2 Rivals'], [3, '3 Rivals'], ['tag', 'Tag-Team 2v2']], () => quick.rivals, (v) => { quick.rivals = v; }, 'Against: ');
	pick(lv, [['easy', 'Easy'], ['normal', 'Normal']], () => quick.level, (v) => { quick.level = v; }, 'Computer: ');
	box.append(rivals, lv, h('div', 'muted', 'Optional rules (from the rulebook):'), optionsBox(quick.opts));
	teamPicker('Quick Match', (team) => {
		const names = SOLO.COMPUTER_NAMES.slice(), used = new Set(team), seats = [{ name: myName(), pets: team }];
		const tag = quick.rivals === 'tag';
		for (let i = 0; i < (tag ? 3 : quick.rivals); i++) seats.push({ name: names[i], pets: randomTeam(used), cpu: quick.level });
		paidSeed().then((sd) => startLocal({ seed: 'q' + sd, seats, opts: { ...quick.opts }, ...(tag ? { tagTeam: true } : {}) }, { mode: 'quick' }));
	}, { extra: box });
}
/** A computer painter's team: Pets nobody at the table has yet, while there are any (rules.js dealTeam). */
function randomTeam(used, n = R.TEAM_SIZE) { return R.dealTeam(Math.random, used, n); }
const myName = () => (net && net.myName && net.myName()) || 'You';

// ------------------------------------------------------------------ the Painter's Path
function pathScreen() {
	const cleared = SV.pathCleared(), list = h('div', 'rp-path');
	SOLO.PATH.forEach((s, i) => {
		const open = SOLO.stageOpen(s.id, cleared), done = cleared.includes(s.id);
		const b = btn(`<span class="rp-stage-n">${i + 1}</span><span style="flex:1">${esc(s.name)}<small>${esc(s.say)} · ${s.foes.map((f) => esc(f.name) + (f.cpu === 'easy' ? ' (easy)' : '')).join(', ')}</small></span><span class="gold">${done ? '✓ ' + SOLO.PATH_REPEAT : s.stars} ★</span>`, (done ? 'green' : open ? 'blue' : 'grey') + ' rp-stage b-stage-' + s.id, () => {
			if (!open) { toast('Win the match before it first'); return; }
			teamPicker(s.name, (team) => paidSeed().then((sd) => startLocal({ seed: 'path-' + s.id + '-' + sd, seats: [{ name: myName(), pets: team }, ...s.foes.map((f) => ({ name: f.name, pets: f.pets.slice(), cpu: f.cpu }))], opts: { ...s.opts } }, { mode: 'path', stage: s.id })), { back: pathScreen, extra: h('div', 'rp-banner', esc(s.say)) });
		});
		b.disabled = !open;
		list.appendChild(b);
	});
	screen("Painter's Path", [h('div', 'rp-credit', 'Eight matches against named painters. A first win pays the stage\'s stars; a win after that pays ' + SOLO.PATH_REPEAT + '.'), list, btn('Back', 'grey b-back', menu)]);
}

// ------------------------------------------------------------------ a match on this device
function startLocal(setup, more) {
	setup = { ...setup, rev: more.rev || R.RP_RULES_REV };   // (the rules it is played on, kept with its recipe; more.rev: an older rev, for the tests)
	// (my Pets in the finishes I wear: in the setup, so the table, its watchers and its replay all show them)
	if (setup.seats[0] && !setup.seats[0].cpu && !setup.seats[0].wear) { const wear = {}; for (const id of setup.seats[0].pets) { const f = wearNow(id); if (f > 0) wear[id] = f; } if (Object.keys(wear).length) setup = { ...setup, seats: [{ ...setup.seats[0], wear }, ...setup.seats.slice(1)] }; }
	const S = R.newMatch(setup);
	if (!S) { toast('That match could not be set up'); return; }
	M = { kind: 'local', S, setup, actions: [], seat: 'a', mode: more.mode, stage: more.stage || null };
	lastLogN = -1; flownN = -1; feedLines.length = 0; overShown = false; paid = false;
	SV.saveRun({ setup, actions: [], mode: M.mode, stage: M.stage });
	refresh();
	startBroadcast();
	cpuSoon();
}
// THE FIRST MATCH (learn.js; owner 2026-12-10): one scripted match that teaches by doing. The coach says one thing to do,
// the table takes only that (doAct), and Pip's turns are written out. Not saved, not shown live, no replay, no stars.
function startLearn() {
	const S = LEARN.learnMatch(R);
	if (!S) { toast('The lesson could not be set up'); return; }
	stopPublisher();
	M = { kind: 'local', S, setup: { ...LEARN.LEARN_SETUP, rev: R.RP_RULES_REV }, actions: [], seat: 'a', mode: 'learn', stage: null, learn: { step: 0, rival: [], nudges: 0 } };
	lastLogN = -1; flownN = -1; feedLines.length = 0; overShown = false; paid = false;
	refresh();
}
const learnStep = () => (M && M.mode === 'learn' ? LEARN.STEPS[M.learn.step] || null : null);
/** The coach's card on the table: where the lesson is, what to do now, "Show me" and "Skip". */
function coachBox(V) {
	const st = learnStep(), prev = LEARN.STEPS[M.learn.step - 1], waiting = !V.over && (V.cur !== V.me) && prev && prev.after;
	const box = h('div', 'rp-panel rp-coach');
	box.setAttribute('role', 'status'); box.dataset.step = st ? st.id : 'done';
	box.appendChild(h('div', 'rp-coach-head', `<b>Coach</b><span class="muted">${V.over ? 'done' : 'step ' + Math.min(LEARN.STEPS.length, M.learn.step + 1) + ' of ' + LEARN.STEPS.length}</span>`));
	box.appendChild(h('div', 'rp-coach-say', esc(V.over ? LEARN.DONE : waiting ? prev.after : st ? st.say : '')));
	const row = h('div', 'rp-row rp-coach-row');
	if (!V.over && !waiting && st) {
		if (!st.want) row.appendChild(btn('Next', 'green small b-coach-next', () => { M.learn.step++; sel = null; render(V_()); if (padUsed) focusEl(document.querySelector('.b-coach-next') ? '.b-coach-next' : '.b-coach-show'); }));
		else row.appendChild(btn('Show me', 'blue small b-coach-show', () => { const a = st.demo(M.S); if (a) doAct(a); }));
	}
	if (!V.over) row.appendChild(btn('Skip the lesson', 'grey small b-coach-skip', () => menu()));
	box.appendChild(row);
	return box;
}
/** After the table is drawn: what the step is about is ringed. */
function coachSpots(V) {
	const st = learnStep(); if (!st || V.over || V.cur !== V.me || !st.spot) return;
	for (const q of st.spot) for (const e of app.querySelectorAll(q)) e.classList.add('rp-coach-spot');
}
/** An action that is not the one asked for: nothing is played, and the coach says so. */
function coachNudge() {
	M.learn.nudges++;
	sound.play('cancel');
	const box = app.querySelector('.rp-coach'); if (box) { box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge'); }
	toast('Not that one yet: do what the coach says (or press "Show me")');
}
function resumeLocal(run) {
	const S = R.replay({ setup: run.setup, actions: run.actions });
	if (!S || S.over) { SV.clearRun(); menu(); return; }
	M = { kind: 'local', S, setup: run.setup, actions: run.actions.slice(), seat: 'a', mode: run.mode || 'quick', stage: run.stage || null };
	lastLogN = -1; flownN = -1; feedLines.length = 0; overShown = false; paid = false;
	refresh(true);
	startBroadcast();
	cpuSoon();
}
let cpuTimer = null;
function cpuSoon() {
	clearTimeout(cpuTimer);
	if (!M || M.kind !== 'local' || M.S.over) return;
	const seat = R.toAct(M.S), P = seat && R.playerOf(M.S, seat);
	if (!P || !P.cpu) return;
	cpuTimer = setTimeout(() => {
		if (!M || M.kind !== 'local') return;
		const s2 = R.toAct(M.S), Q = s2 && R.playerOf(M.S, s2);
		if (!Q || !Q.cpu) return;
		if (inFlight()) return;   // (endFlight calls cpuSoon again)
		const a = M.mode === 'learn' ? (M.S.pending || M.S.choice ? R.idleAction(M.S) : M.learn.rival.shift() || { t: 'pass' }) : choose(M.S, s2, Q.cpu) || R.idleAction(M.S);   // (the lesson: Pip's turns are written out)
		localAct(s2, a);
	}, CPU_STEP_MS);
}
function localAct(seat, a) {
	const why = R.act(M.S, seat, a);
	if (why) return why;
	M.actions.push([seat, a]);
	if (M.mode === 'learn') { if (seat === M.seat && a.t !== 'choose' && a.t !== 'let' && a.t !== 'paper') { const st = learnStep(); if (st && st.rival) M.learn.rival = st.rival.map((x) => ({ ...x })); M.learn.step++; } }   // (the lesson moves on; it is not saved)
	else if (!M.S.over) SV.saveRun({ setup: M.setup, actions: M.actions, mode: M.mode, stage: M.stage });
	refresh();
	cpuSoon();
	return null;
}

// ------------------------------------------------------------------ an action from the player
async function doAct(a) {
	if (!M || (M.kind !== 'local' && M.kind !== 'online')) return;
	if (inFlight() && a.t !== 'paper' && a.t !== 'let') return;   // (a throw is in the air: nothing else until it has landed)
	if (M.mode === 'learn' && a.t !== 'choose' && a.t !== 'let' && a.t !== 'paper' && a.t !== 'concede') { const st = learnStep(); if (!st || !st.want || !st.want(a, M.S)) { sel = null; coachNudge(); render(V_()); return; } }   // (the lesson takes one thing at a time)
	sel = null;
	const why = M.kind === 'local' ? localAct(M.seat, a) : await onlineAct(a);
	if (why) { toast(why[0].toUpperCase() + why.slice(1)); sound.play('cancel'); refresh(); }
}

// ------------------------------------------------------------------ drawing the table
const V_ = () => (M ? (M.kind === 'local' || M.kind === 'replay' ? R.view(M.S, M.kind === 'replay' ? null : M.seat) : M.V) : null);
/** What may be done now, read from the view (rules.js fromView): an online page has only its view. */
const legalNow = (V) => (V && V.me && !V.over ? R.legal(R.fromView(V), V.me) : []);
/**
 * A Pet's card. more: { owner: { name, hue } (a tag: whose Pet, on the Canvas), preview: [result of symbol 0, of symbol 1]
 * (what the Pet would become: R.mix results, or null), go: a Canvas color (it can move there now) }.
 */
function petCard(pv, cls, onClick, more = {}) {
	const b = h('button', 'rp-pet ' + (cls || ''));
	b.type = 'button';
	b.dataset.uid = pv.uid;
	b.style.setProperty('--hue', pv.hue || '#999');
	const syms = h('div', 'rp-syms');
	for (const k of [0, 1]) {
		const s = h('span', 'rp-sym', pv.stacks[k] ? `<span class="n">${pv.stacks[k]}</span>` : '');
		s.insertAdjacentHTML('afterbegin', shapeSvg(pv.colors[k], 48));   // (the maker's Full icon IS the swatch: its color and its shape) s.title = `${CN[pv.colors[k]]} (${SWATCH_SHAPE_NAME[pv.colors[k]]})`;   // (every swatch has its shape, as on the cards)
		s.dataset.slot = k; s.dataset.sym = pv.uid + ':' + k; s.dataset.l = pv.colors[k];
		s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${CN[pv.colors[k]]} swatch${pv.stacks[k] ? ', painted on' : ''}`);
		syms.appendChild(s);
	}
	b.appendChild(syms);
	b.appendChild(h('div', 'rp-art', petPic(pv.id, R.petById(pv.id) ? R.petById(pv.id).n : 0, pv.f, pv.hue)));   // (the drawing on its card; a transformed Pet shows its second form's)
	if (pv.powers && pv.powers.some((x) => x.on)) b.appendChild(h('span', 'rp-bolt on', '⚡'));
	if (more.preview && more.preview.some(Boolean)) {   // (paint or throw picked: what each ringed symbol would make)
		const row = h('div', 'rp-prev');
		for (const m of more.preview) { const s = h('span', 'rp-prev-p' + (m && m.wipe ? ' wipe' : '') + (m && m.c ? ' good' : ''), m ? (m.wipe ? '💥' : m.c ? `<i>✓</i><span class="t">${esc(CN[m.c])}</span>` : '<i>·</i><span class="t">no spot</span>') : ''); if (m && !m.wipe) s.style.background = m.hex; if (!m) s.style.visibility = 'hidden'; if (m) s.title = m.wipe ? 'Opposites: wiped out!' : 'It would be ' + m.name + (m.c ? ' (the ' + CN[m.c] + ' Canvas spot)' : ' (no Canvas spot)'); row.appendChild(s); }
		b.appendChild(row);
	} else b.appendChild(h('div', 'rp-tc', esc(pv.shade || '')));
	if (more.owner) { const o = h('span', 'rp-owner', esc(more.owner.name)); o.style.setProperty('--seat', more.owner.hue); b.appendChild(o); }
	if (more.go && more.go.length) { const g = h('span', 'rp-go', '➜'); g.style.background = more.go.length > 1 ? `linear-gradient(90deg, ${CH[more.go[0]]} 50%, ${CH[more.go[1]]} 50%)` : CH[more.go[0]]; g.title = 'It can move to the ' + more.go.map((c) => CN[c]).join(' or ') + ' spot'; b.appendChild(g); }
	b.appendChild(h('div', 'rp-name', esc(pv.name)));
	b.appendChild(h('div', 'rp-by', 'by ' + esc(pv.by)));
	b.title = `${pv.name} by ${pv.by}: ${pv.shade}`;
	if (more.say) b.setAttribute('aria-label', more.say);
	if (onClick) b.addEventListener('click', (e) => { sound.play('button'); onClick(e); });
	return b;
}
/** The Canvas spots a Pet (its view) may go to: 1, none, or the 2 of an "either" Pet (2 secondaries). */
const spotsOf = (pv) => pv.spots || (pv.color ? [pv.color] : []);
// EVERY THROW TAKES ITS TIME (the game's maker, 2026-12-08: "slow down the animation of using a color to be 4 seconds to
// give your opponent time to respond by playing newspaper"). A throw is announced and the table is held as it was for
// THROW_MS; then what came of it is shown. It is the same wait whether or not anybody holds a Newspaper, so the wait
// tells the thrower nothing. The painter who IS asked sees the question at once, with the same time on it (newspaperAsk).
// Where each Canvas spot is on the maker's Canvas mat: its middle (% across, % down) and how its card slot is turned.
// (his slots at the sides lie 60 degrees over, their feet toward the middle of the mat)
const MAT_SPOT = Object.freeze({ R: [50, 20.1, 0], O: [81.4, 27.8, 60], Y: [81.4, 71.9, -60], G: [50, 80, 0], B: [18.6, 71.9, 60], P: [18.6, 27.8, -60] });
const THROW_MS = 4000;
const throwMs = () => (window.__rpets && window.__rpets.newsMs) || window.__rpThrowMs || THROW_MS;   // (the tests shorten it)
let flightUntil = 0, flightTimer = null, flownN = -1, flingTimer = null;
const inFlight = () => Date.now() < flightUntil;
function startFlight(V, e) {
	const ms = throwMs();
	flightUntil = Date.now() + ms; flownN = V.n;
	const old = document.querySelector('.rp-flight'); if (old) old.remove();
	const tgt = V.pets[e.to], b = h('div', 'rp-flight', `<span>${esc(seatName(V, e.seat))}'s ${esc(petName(V, e.uid))} throws ${cword(CH[e.c], CN[e.c])} at ${esc(tgt ? whose(V, e.to) + ' ' + tgt.name : 'a Pet')}…</span><i></i>`);
	b.lastChild.style.animationDuration = ms + 'ms';
	document.body.appendChild(b);
	// (the paint gathers over the thrower, bubbling, then is flung: the rush of air comes when it leaves)
	psfx('gather', { c: e.c });
	clearTimeout(flingTimer); flingTimer = setTimeout(() => psfx('fling', { c: e.c }), Math.max(0, ms * INK_WIND - 120));
	// (the paint itself: it gathers over the thrower, then flies to the Pet it was thrown at)
	const from = petSpot(e.uid), to = petSpot(e.to); if (from && to) inkFly(from, to, CH[e.c], ms);
	// (the lesson: while its throw is in the air the coach says what a throw's 4 seconds are for)
	if (M.mode === 'learn') { const prev = LEARN.STEPS[M.learn.step - 1], say = document.querySelector('.rp-coach-say'); if (prev && prev.after && say) say.textContent = prev.after; for (const x of document.querySelectorAll('.rp-coach-spot')) x.classList.remove('rp-coach-spot'); }
	clearTimeout(flightTimer);
	flightTimer = setTimeout(endFlight, ms);
}
function endFlight() {
	flightUntil = 0; clearTimeout(flightTimer); flightTimer = null;
	const b = document.querySelector('.rp-flight'); if (b) b.remove();
	if (!M) return;
	// (a computer painter who was asked answers now, before the table is shown: its thinking adds nothing to the wait)
	if (M.kind === 'local') for (let g = 0; g < 8 && M.S.pending && !M.S.over; g++) { const s = R.toAct(M.S), Q = s && R.playerOf(M.S, s); if (!Q || !Q.cpu) break; const a = choose(M.S, s, Q.cpu) || R.idleAction(M.S); if (R.act(M.S, s, a)) break; M.actions.push([s, a]); }
	if (M.kind === 'local' && !M.S.over && M.mode !== 'learn') SV.saveRun({ setup: M.setup, actions: M.actions, mode: M.mode, stage: M.stage });
	refresh();
	cpuSoon();
}
function refresh(instant) {
	const V = V_();
	if (!V) return;
	if (inFlight()) return;   // (the table is held until the throw has had its time: endFlight shows it)
	// a new throw in a match being played: hold the table (unless it is this painter who is asked: they get the question)
	const live = !instant && (M.kind === 'local' || M.kind === 'online') && lastLogN >= 0 && V.n > flownN;
	const thrown = live && V.log.find((e) => e.n > lastLogN && e.t === 'throw' && (!e.power || V.rev >= 7));   // (rev 7: a power's throw takes its 4 seconds too)
	if (thrown && !(V.pending && V.pending.ask === V.me) && app.querySelector('.rp-table')) { startFlight(V, thrown); return; }
	playLog(V, instant);
	render(V);
	inkPlay(); shownV = V;
	afterChange(V);
}
/**
 * The Canvas goes between the palettes (owner, 2026-12-09). In the one-column table (a phone held upright) it takes the
 * room between the Rivals' boards and yours, so all of it shows; when they leave too little it keeps a least height and
 * the table scrolls.
 */
function fitCanvas() {
	const T = app.querySelector('.rp-table'), cw = T && T.querySelector('.rp-canvas-wrap');
	if (!cw) return;
	cw.style.height = '';
	if (getComputedStyle(T).display !== 'flex') return;
	const rv = T.querySelector('.rp-rivals'), me = T.querySelector('.rp-me');
	const coach = T.querySelector('.rp-coach');   // (the lesson's coach takes its room at the top)
	const room = T.clientHeight - (rv ? rv.offsetHeight : 0) - (me ? me.offsetHeight : 0) - (coach ? coach.offsetHeight + 8 : 0) - 22;
	cw.style.height = Math.max(190, Math.min(room, 352)) + 'px';
}
/** The hand is one row: when its cards would not fit the room they have, they overlap (never by more than three quarters of a card). */
function fitHand() {
	const hand = app.querySelector('.rp-hand'), cards = hand ? [...hand.querySelectorAll('.rp-card')] : [];
	if (!cards.length) return;
	for (const c of cards) c.style.marginLeft = '';
	const cs = getComputedStyle(hand), w = cards[0].offsetWidth, gap = parseFloat(cs.columnGap) || 0;
	const room = hand.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4 - w * 0.3, n = cards.length;   // (less a little: the cards at the ends of the fan lean outward)
	const need = n * w + (n - 1) * gap;
	if (n < 2 || need <= room) return;
	const step = Math.max(w * 0.25, (room - w) / (n - 1));
	cards.forEach((c, i) => { if (i) c.style.marginLeft = (step - w - gap) + 'px'; });
}
addEventListener('resize', () => { fitCanvas(); fitHand(); });
// THE LOOK OF A CHANGE ON THE TABLE (the game's maker, 2026-12-12, built on the owner's say 2026-12-13):
//   * "Cards should change color depending on their blend": a Pet's card is tinted with its blend's color (css/studio.css
//     reads --hue); when the blend changes, the color it had washes off the card (.rp-blendfx);
//   * "Can pet cards be animated like color cards to show where they move from?": the table is built anew on every change,
//     so each Pet card's place is noted before and, where it has moved, the new card glides there from the old place.
// Drawing only: nothing here reads or changes the match. Off with "less motion" (the painter's switch, or the device's).
const GLIDE_MS = 480, BLEND_MS = 700, GLIDE_MIN = 12;
const lookStats = { glides: 0, blends: 0, moved: {}, blended: {} };   // (for the tests: how many, and which Pets)
let lookOf = null; const lastHue = new Map(), blending = new Map();
const stillNow = () => document.documentElement.classList.contains('rp-still') || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/** Where each Pet card on the table is now: uid -> { x, y } (a Pet drawn twice is taken once). */
function snapPets() { const out = new Map(); for (const el of app.querySelectorAll('.rp-table .rp-pet[data-uid]')) if (!out.has(el.dataset.uid)) { const r = el.getBoundingClientRect(); if (r.width > 2) out.set(el.dataset.uid, { x: r.left, y: r.top }); } return out; }
function changeLook(T, before) {
	if (lookOf !== M) { lookOf = M; lastHue.clear(); blending.clear(); before = new Map(); }   // (another match: nothing to compare with)
	const now = performance.now(), still = stillNow(), seen = new Set();
	for (const el of T.querySelectorAll('.rp-pet[data-uid]')) {
		const uid = el.dataset.uid; if (seen.has(uid)) continue; seen.add(uid);
		const hue = el.style.getPropertyValue('--hue'), was = lastHue.get(uid);
		if (was && hue && was !== hue) { blending.set(uid, { was, at: now }); lookStats.blends++; lookStats.blended[uid] = (lookStats.blended[uid] || 0) + 1; }
		if (hue) lastHue.set(uid, hue);
		const bl = blending.get(uid);
		if (bl && now - bl.at < BLEND_MS && !still) { const fx = h('i', 'rp-blendfx'); fx.style.setProperty('--hue-was', bl.was); fx.style.animationDelay = '-' + Math.round(now - bl.at) + 'ms'; fx.setAttribute('aria-hidden', 'true'); el.appendChild(fx); } else if (bl) blending.delete(uid);
		const b = before.get(uid); if (!b) continue;
		const r = el.getBoundingClientRect(), dx = b.x - r.left, dy = b.y - r.top;
		if (Math.abs(dx) < GLIDE_MIN && Math.abs(dy) < GLIDE_MIN) continue;
		lookStats.glides++; lookStats.moved[uid] = (lookStats.moved[uid] || 0) + 1;
		if (still || !el.animate) continue;
		el.classList.add('rp-glide');
		const an = el.animate([{ transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.06)` }, { transform: 'translate(0, 0) scale(1)' }], { duration: GLIDE_MS, easing: 'cubic-bezier(.2, .8, .2, 1)' });
		an.onfinish = an.oncancel = () => el.classList.remove('rp-glide');
	}
}
function render(V) {
	hideOutcome();
	const oldT = app.querySelector('.rp-table'), keepScroll = oldT ? oldT.scrollTop : 0, petsWere = snapPets();
	app.innerHTML = '';
	const right = [];
	if (M.kind === 'local' || M.kind === 'online') right.push(btn('Menu <span class="bal-key">⏎</span>', 'grey small b-menu', () => fieldMenu()));
	if (M.kind === 'spectate' || M.kind === 'replay') right.push(btn('Main menu', 'grey small b-home', () => { location.href = '/rainbowpets/'; }));
	app.appendChild(top(right));
	if (M.kind === 'spectate') app.appendChild(h('div', 'rp-banner', `Watching <b>${esc(SPECTATE)}</b>` + (specStatus ? ' · ' + esc(specStatus) : '')));
	const legal = M.kind === 'local' || M.kind === 'online' ? legalNow(V) : [];
	const can = (pred) => legal.some(pred);
	if (V.teams) app.appendChild(h('div', 'rp-banner rp-teams', 'Tag-Team · ' + V.teams.map((t) => `<b>${esc(teamName(V, t))}</b> ${V.players.find((p) => p.seat === t[0]).sideOnCanvas}/3`).join(' vs ')));
	const T = h('div', 'rp-table');
	// rivals (and a Tag-Team partner, first)
	const rivals = h('div', 'rp-rivals');
	const others = V.players.filter((P) => P.seat !== V.me || !V.me).sort((x, y) => (isPartner(V, y.seat) ? 1 : 0) - (isPartner(V, x.seat) ? 1 : 0));
	for (const P of others) rivals.appendChild(board(V, P, legal, true));
	T.appendChild(rivals);
	// the Canvas
	// (the maker's Canvas mat is the Canvas: each spot sits on its card slot there, turned as he drew it)
	const cw = h('div', 'rp-canvas-wrap'), cv = h('div', 'rp-canvas mat');
	cv.style.backgroundImage = `url("${matUrl('canvas_mat')}")`;
	R.WHEEL.forEach((c) => {
		const [x, y, turn] = MAT_SPOT[c];
		const spot = h('div', 'rp-cspot');
		spot.style.left = x + '%'; spot.style.top = y + '%'; spot.style.setProperty('--spot', CH[c]); spot.style.setProperty('--turn', turn + 'deg');
		spot.dataset.spot = c;
		spot.setAttribute('role', 'group'); spot.setAttribute('aria-label', `The ${CN[c]} Canvas spot` + (V.canvas[c].length ? '' : ', empty'));
		const stack = V.canvas[c], topUid = stack[stack.length - 1];
		if (topUid) { spot.classList.add('has-pet'); spot.appendChild(petNode(V, topUid, legal, 'sm')); }
		else spot.appendChild(h('span', 'rp-cspot-empty', shapeSvg(c, 44) + `<span>${CN[c]}</span>`));   // (the Canvas mat marks each spot with its swatch's shape)
		// (a Pet picked that can move here: the spot glows, and is itself a button)
		const goes = sel && sel.k === 'pet' && V.pets[sel.uid] && spotsOf(V.pets[sel.uid]).includes(c);   // (an "either" Pet: both of its spots)
		const mv = goes && legal.find((a) => a.t === 'move' && a.pet === sel.uid && (a.to === undefined || a.to === c));
		if (mv) { spot.classList.add('is-dest'); spot.appendChild(btn('➜ Move here', 'green small rp-cspot-go b-move-here', () => doAct(mv))); }
		if (goes && !mv) spot.classList.add('is-home');
		if (stack.length > 1) spot.appendChild(h('span', 'rp-under', '+' + (stack.length - 1) + ' under'));
		spot.appendChild(h('span', 'rp-cspot-lbl', CN[c]));
		cv.appendChild(spot);
	});
	const mid = h('div', 'rp-canvas-mid', V.over ? '' : `<span class="rp-turnpill${isYou(V, V.cur) ? ' mine' : ''}" style="--seat:${seatHue(V.cur)}">${isYou(V, V.cur) ? 'Your turn' : esc(seatName(V, V.cur)) + "'s turn"}</span><small>Turn ${V.turn}</small>`);
	cv.appendChild(mid);
	cw.appendChild(cv);
	T.appendChild(cw);
	// side: info + feed
	const side = h('div', 'rp-side');
	side.appendChild(h('div', 'rp-panel rp-info', infoHtml(V)));
	const feed = h('div', 'rp-panel rp-feed'); for (const l of feedLines.slice(0, 14)) feed.appendChild(h('div', 'rp-line t-' + l.t, '<span class="rp-mark">' + (l.c && CH[l.c] ? dot(l.c) + ' ' : '') + esc(l.text) + '</span>'));   // (the log: a line about a color starts with its swatch)
	side.appendChild(feed);
	T.appendChild(side);
	if (M.mode === 'learn') { T.classList.add('is-learn'); T.appendChild(coachBox(V)); }
	// me
	const meBox = h('div', 'rp-me');
	const mine = V.players.find((p) => p.seat === V.me);
	if (mine) meBox.appendChild(board(V, mine, legal, false));
	if (mine && mine.hand) {
		const hand = h('div', 'rp-hand');
		mine.hand.forEach((c, hi) => {
			const b = h('button', 'rp-card rp-nav' + (c.c === 'N' ? ' news' : '') + (sel && sel.k === 'card' && sel.card === c.id ? ' is-sel' : ''), c.c === 'N' ? 'News' : CN[c.c]);
			b.type = 'button'; b.dataset.card = c.id; b.dataset.c = c.c; b.style.setProperty('--c', CH[c.c] || '#999'); b.style.setProperty('--o', ((hi - (mine.hand.length - 1) / 2) * Math.min(1, 4 / Math.max(1, mine.hand.length - 1))).toFixed(3));   // (its place in the fan: the end cards lean 6 degrees at most, however long the hand)
			b.classList.add('pic'); b.style.backgroundImage = `url("${colorUrl(c.c)}")`; b.title = c.c === 'N' ? 'Newspaper' : CN[c.c];
		b.setAttribute('aria-label', (c.c === 'N' ? 'Newspaper card: blocks a throw' : CN[c.c] + ' card') + (sel && sel.k === 'card' && sel.card === c.id ? ', picked' : '')); b.setAttribute('aria-pressed', sel && sel.k === 'card' && sel.card === c.id ? 'true' : 'false');   // (the maker's Color Cards: a quarter of a Pet card)
			if (c.c === 'W') b.style.color = '#2a2530';
			b.addEventListener('click', () => { sound.play('cardSlide1'); sel = sel && sel.card === c.id ? null : { k: 'card', card: c.id }; render(V); focusEl(`.rp-card[data-card="${c.id}"]`); });
			hand.appendChild(b);
		});
		meBox.appendChild(hand);
	}
	// the bar: what is used, what the selection can do, pass
	const bar = h('div', 'rp-bar');
	if (M.kind === 'local' || M.kind === 'online') {
		const myTurn = V.cur === V.me && !V.pending && !V.over;
		for (const k of R.ACTIONS) bar.appendChild(h('span', 'rp-act' + (V.used[k] ? ' used' : '') + (myTurn ? '' : ' idle'), { paint: '🖌 Paint', move: '➜ Move', throw: '💦 Throw' }[k] + (V.used[k] ? ' <b>✓</b>' : '')));
		if (sel && sel.k === 'pet') for (const mv of legal.filter((a) => a.t === 'move' && a.pet === sel.uid)) bar.appendChild(btn((mv.to ? 'Move to ' + CN[mv.to] : 'Move to the Canvas') + (freeMoveV(V, sel.uid) ? ' (free)' : ''), 'green b-move', () => doAct(mv)));   // (an "either" Pet: a button for each spot)
		if (sel && sel.k === 'pet' && can((a) => a.t === 'retreat' && a.pet === sel.uid)) bar.appendChild(btn('Fly back to the Palette', 'blue b-retreat', () => doAct({ t: 'retreat', pet: sel.uid })));
		if (sel) bar.appendChild(btn('Cancel <span class="bal-key">X</span>', 'grey small b-cancel', () => { sel = null; render(V); }));
		const pb = btn('Pass <span class="bal-key">C</span>', 'red b-pass', () => doAct({ t: 'pass' }));
		pb.disabled = !myTurn;
		bar.appendChild(pb);
	}
	meBox.appendChild(bar);
	{ const hintText = hint(V, legal); meBox.appendChild(h('div', 'rp-hint', hintText ? `<span>${esc(hintText)}</span>` : '')); }
	T.appendChild(meBox);
	app.appendChild(T);
	// The table is its own scroll box (a phone, a short window) and is built anew on every change: keep where the
	// player had scrolled it, or every move by anyone would throw the view back to the top (Dan, 2026-11-29).
	fitCanvas(); fitHand();
	if (keepScroll) T.scrollTop = keepScroll;
	changeLook(T, petsWere);
	if (M.kind === 'replay') app.appendChild(replayBar());
	mood(V.over ? (playing() && iWon(V) ? 'won' : 'over') : V.cur === V.me ? 'me' : 'rival');
	drawStains();
	if (M.mode === 'learn') coachSpots(V);
	restoreFocus();
	if (M.kind === 'local' || M.kind === 'online') choiceAsk(V);
	playFx(V);
}
/** The short animations: a Pet just painted, splatted, moved or powered; a card just drawn; "Your turn!". */
let seenCards = { seed: null, ids: new Set() }, lastCur = null, startShown = null;
function playFx(V) {
	for (const [u, f] of Object.entries(fx)) for (const el of app.querySelectorAll(`.rp-pet[data-uid="${u}"]`)) { el.classList.add('fx-' + f.t); if (f.c) el.style.setProperty('--fxc', f.c); }
	fx = {};
	const me = V.players.find((p) => p.seat === V.me);
	if (seenCards.seed !== V.seed) seenCards = { seed: V.seed, ids: new Set(me && me.hand ? me.hand.map((c) => c.id) : []) };
	if (me && me.hand) for (const c of me.hand) if (!seenCards.ids.has(c.id)) { seenCards.ids.add(c.id); const el = app.querySelector(`.rp-card[data-card="${c.id}"]`); if (el) el.classList.add('fx-draw'); }
	const mineNow = playing() && V.cur === V.me && !V.over;
	// (rules rev 19: "Game Start!" announced as a match begins, before its first wipe-outs and powers)
	if (V.seed !== startShown && !V.n && (V.log || []).some((e) => e.t === 'gamestart')) { startShown = V.seed; bigBanner('Game Start!'); speak('Game start', true); }
	else if (mineNow && lastCur !== null && lastCur !== V.me) { bigBanner('Your turn!'); speak('Your turn', true); }
	lastCur = V.cur;
}
function bigBanner(text) {
	const old = document.querySelector('.rp-bigbanner'); if (old) old.remove();
	const b = h('div', 'rp-bigbanner', esc(text)); document.body.appendChild(b);
	setTimeout(() => b.remove(), 1400);
}
function board(V, P, legal, small) {
	const b = h('div', 'rp-panel rp-board' + (V.cur === P.seat && !V.over ? ' is-turn' : '') + (P.out ? ' is-out' : '') + (isPartner(V, P.seat) ? ' is-partner' : ''));
	b.dataset.seat = P.seat;
	b.style.setProperty('--seat', seatHue(P.seat));
	const head = h('div', 'rp-board-head', `<b class="rp-seatname">${esc(isYou(V, P.seat) ? 'You' : P.name)}</b>${isPartner(V, P.seat) ? ' <span class="rp-tag">your partner</span>' : ''}${P.cpu ? ' <span class="muted">(computer' + (P.cpu === 'easy' ? ', easy' : '') + ')</span>' : ''}`);
	{ const cn = h('span', 'rp-counts', `<span class="rp-count k-canvas">${ICON.canvas}<b>${V.teams ? P.onCanvas + ' (team ' + P.sideOnCanvas + '/3)' : P.onCanvas + '/3'}</b></span><span class="rp-count k-deck">${ICON.deck}<b>${P.deck}</b></span><span class="rp-count k-hand">${ICON.hand}<b>${P.handN}</b></span><span class="rp-count k-scrap">${ICON.scrap}<b>${P.scrap.length}</b></span>${P.out ? '<span class="rp-count k-out"><b>OUT</b></span>' : ''}`); cn.setAttribute('role', 'img'); cn.setAttribute('aria-label', `${V.teams ? P.sideOnCanvas : P.onCanvas} of 3 Pets on the Canvas, ${P.deck} cards in the deck, ${P.handN} in hand, ${P.scrap.length} scrapped${P.out ? ', out of the match' : ''}`); cn.title = cn.getAttribute('aria-label'); head.appendChild(cn); }
	b.setAttribute('role', 'group'); b.setAttribute('aria-label', (isYou(V, P.seat) ? 'Your' : P.name + "'s") + ' board' + (V.cur === P.seat && !V.over ? ', playing now' : ''));
	// (Lightning Glow: a Rival of Mia's painter plays with their hand shown to everybody)
	if (P.shown && !isYou(V, P.seat)) head.appendChild(h('span', 'rp-shown', '<span class="muted">hand shown:</span> ' + (P.shown.length ? P.shown.map((c) => (c === 'N' ? '📰' : dot(c))).join('') : 'empty')));
	b.appendChild(head);
	if (!small || true) {
		// (a Palette mat lies under the 3 spots, on a screen with room for it. Until the maker draws one for the table's shape,
		// it is the one drawn in code for that shape, palettemat.js: a cut of his whole play mat ran off the sides. Owner, 2026-12-14.)
		const pal = h('div', 'rp-palette mat');
		pal.style.setProperty('--mat', `url("${paletteMatUrl()}")`);
		P.palette.forEach((st, i) => {
			const box = h('div', 'rp-spotbox');
			if (st.length) { box.appendChild(petNode(V, st[st.length - 1], legal, small ? 'sm' : '')); if (st.length > 1) box.appendChild(h('span', 'rp-under', '+' + (st.length - 1))); }
			else {
				const target = sel && sel.k === 'extra' && legal.some((a) => a.t === 'extra' && a.pet === sel.uid && a.spot === i);
				const o = h('button', 'rp-open' + (target ? ' is-target rp-nav' : ''), target ? 'Put it here' : 'open');
				o.type = 'button'; o.dataset.spot = i;
				if (target) o.addEventListener('click', () => doAct({ t: 'extra', pet: sel.uid, spot: i }));
				box.appendChild(o);
			}
			pal.appendChild(box);
		});
		b.appendChild(pal);
	}
	if (P.extra.length || P.wiped.length) {
		const ex = h('div', 'rp-extras', '<span class="muted">Extra:</span>');
		for (const u of P.extra) ex.appendChild(chip(V, u, legal, false));
		if (P.wiped.length) ex.appendChild(h('span', 'muted', ' Wiped out:'));
		for (const u of P.wiped) ex.appendChild(chip(V, u, legal, true));
		b.appendChild(ex);
	}
	return b;
}
/**
 * The legal paint / heal for the card that is PICKED. rules.js legal() lists a paint once for each COLOR in the hand (the
 * first card of it), so with 2 reds in hand only one of them is named: the other red is as good, and is the one played.
 * (Bug, the game's maker 2026-12-08: he picked his second card of a color and was told it "cannot be painted now".)
 */
function forPicked(V, legal, test) {
	if (!sel || sel.k !== 'card') return null;
	const me = V.players.find((p) => p.seat === V.me), col = (id) => ((me && me.hand || []).find((c) => c.id === id) || {}).c;
	const a = legal.find((x) => test(x) && (x.card === sel.card || (col(x.card) && col(x.card) === col(sel.card))));
	return a ? { ...a, card: sel.card } : null;
}
function chip(V, u, legal, wiped) {
	const pv = V.pets[u], mine = isAlly(V, pv.owner);
	const healCard = forPicked(V, legal, (a) => a.t === 'heal' && a.pet === u);
	const c = h('button', 'rp-chip rp-nav' + (wiped ? ' wiped' : '') + (sel && sel.k === 'extra' && sel.uid === u ? ' is-sel' : '') + (healCard ? ' is-target' : ''), petPic(pv.id, R.petById(pv.id).n, pv.f, pv.hue, { wiped, size: 26 }) + esc(pv.name));
	c.type = 'button'; c.dataset.uid = u;
	c.setAttribute('aria-label', `${pv.name}, ${isYou(V, pv.owner) ? 'yours' : seatName(V, pv.owner) + "'s"}, ${wiped ? 'wiped out' : 'an Extra Pet, not on the table'}${healCard ? ', can be healed' : ''}`);
	c.addEventListener('click', () => {
		sound.play('button');
		info = u;
		if (healCard) { doAct(healCard); return; }
		if (mine && !wiped && legal.some((a) => a.t === 'extra' && a.pet === u)) { sel = sel && sel.uid === u ? null : { k: 'extra', uid: u }; }
		render(V);
	});
	return c;
}
/** A Pet on the table: a card whose symbols are buttons when they can be painted, thrown from or thrown at. */
function petNode(V, uid, legal, size) {
	const pv = V.pets[uid], mine = isAlly(V, pv.owner);
	const paintTo = (k) => forPicked(V, legal, (a) => a.t === 'paint' && a.pet === uid && a.slot === k);
	const throwTo = (k) => sel && sel.k === 'throw' && legal.find((a) => a.t === 'throw' && a.from === sel.from && a.slot === sel.slot && a.to === uid && a.toSlot === k);
	const throwFrom = (k) => mine && legal.some((a) => a.t === 'throw' && a.from === uid && a.slot === k);
	// (the color in hand, or about to be thrown: each ringed symbol shows what the Pet would become, a wipe-out in red)
	const me = V.players.find((p) => p.seat === V.me), held = sel && sel.k === 'card' ? ((me && me.hand || []).find((c) => c.id === sel.card) || {}).c : sel && sel.k === 'throw' && V.pets[sel.from] ? V.pets[sel.from].colors[sel.slot] : null;
	const preview = held && held !== 'N' ? [0, 1].map((k) => { if (!paintTo(k) && !throwTo(k)) return null; const cs = pv.colors.slice(); cs[k] = held; return R.mix(cs[0], cs[1], V.opts, V.rev); }) : null;
	const canGo = !sel && mine && spotsOf(pv).length && legal.some((a) => a.t === 'move' && a.pet === uid);
	const onCv = size === 'sm' && Object.values(V.canvas).some((st) => st[st.length - 1] === uid);
	const owner = onCv ? { name: isYou(V, pv.owner) ? 'You' : seatName(V, pv.owner), hue: seatHue(pv.owner) } : null;
	const worn = pv.wear || 0;   // (the finish her painter wears her in: everyone at the table, and every watcher, sees it)
	const card = petCard(pv, (size || '') + (worn ? ' rp-wear-' + worn : '') + ' rp-nav' + (mine ? ' is-mine' : '') + (sel && (sel.uid === uid || sel.from === uid) ? ' is-sel' : '') + (canGo ? ' can-go' : ''), null, { preview, owner, go: canGo ? spotsOf(pv) : null, say: petSay(V, pv, { go: canGo ? spotsOf(pv) : null, sel: !!(sel && (sel.uid === uid || sel.from === uid)) }) });
	if (worn) { const art = card.querySelector('.rp-art img'); if (art && art.getAttribute('src')) EDITIONS.attach(card.querySelector('.rp-art'), art.getAttribute('src'), worn); }   // (her finish, drawn over her drawing)
	let target = false;
	card.querySelectorAll('.rp-sym').forEach((s) => {
		const k = +s.dataset.slot;
		const nm = `${pv.name}'s ${CN[pv.colors[k]]} swatch`;
		if (paintTo(k) || throwTo(k)) { s.classList.add('is-target'); target = true; s.setAttribute('role', 'button'); s.tabIndex = -1; const o = outcomeOf(V, uid, k); s.setAttribute('aria-label', `${throwTo(k) ? 'Throw at' : 'Paint'} ${nm}${o ? ': it would be ' + (o.wipe ? 'wiped out' : o.name + (o.spots.length ? ', the ' + o.spots.map((c) => CN[c]).join(' or ') + ' spot' : ', no Canvas spot')) : ''}`); }
		else if (throwFrom(k) && !(sel && sel.k === 'card')) { s.classList.add('is-src'); s.setAttribute('role', 'button'); s.tabIndex = -1; s.setAttribute('aria-label', `${nm}: it can be thrown`); }
		if (sel && sel.k === 'throw' && sel.from === uid && sel.slot === k) s.classList.add('is-src');
	});
	if (target) card.classList.add('is-target');
	card.addEventListener('click', (e) => {
		info = uid;
		const symEl = e.target.closest('.rp-sym');
		let k = symEl ? +symEl.dataset.slot : null;
		// a click on the card (not a symbol): the only symbol that would do something, if just one would
		if (k == null) { const ks = [0, 1].filter((j) => paintTo(j) || throwTo(j)); if (ks.length === 1) k = ks[0]; else if (ks.length === 2) k = null; }
		const p = k != null && paintTo(k), t = k != null && throwTo(k);
		if (p) { doAct(p); return; }   // (the paint makes its own sound when it lands: playLog)
		if (t) { doAct(t); return; }
		if (symEl && throwFrom(k)) { sel = { k: 'throw', from: uid, slot: k }; sound.play('button'); render(V); return; }
		if (mine && !(sel && (sel.k === 'card' || sel.k === 'throw'))) { sel = sel && sel.k === 'pet' && sel.uid === uid ? null : { k: 'pet', uid }; render(V); return; }
		render(V);
	});
	return card;
}
const dot = (c) => `<span class="rp-dot" data-c="${c}" title="${CN[c]}">${shapeSvg(c, 18)}</span>`;
/** The colors at a glance: the six mixes that make a Canvas color, and the opposites that wipe a Pet out. */
function colorGuide(V) {
	// (the match's own rules rev: from 2, two secondaries go to either spot, and red / yellow / blue come only from 2 of the same)
	const mixes = [['R', 'Y'], ['Y', 'B'], ['B', 'R'], ['O', 'G'], ['G', 'P'], ['P', 'O']].map(([a, b]) => [a, b, R.mix(a, b, V.opts, V.rev).cs]);
	const res = (cs, a, b) => !cs.length ? `<span class="rp-dot rp-nospot" style="background:linear-gradient(90deg, ${CH[a]} 50%, ${CH[b]} 50%)" title="${R.blendName(a, b)}: no Canvas spot"></span>` : cs.length > 1 ? `<span class="rp-dot" style="background:linear-gradient(90deg, ${CH[cs[0]]} 50%, ${CH[cs[1]]} 50%)" title="${CN[cs[0]]} or ${CN[cs[1]]}"></span>` : dot(cs[0]);
	const either = mixes.some((x) => x[2].length > 1);
	return `<h4>Blend guide</h4><div class="rp-guide">${mixes.map(([a, b, cs]) => `<span class="rp-mix">${dot(a)}+${dot(b)}=${res(cs, a, b)}</span>`).join('')}</div>`
		+ `<div class="rp-guide-note">${dot('R')}+${dot('R')}=${dot('R')} 2 of the same swatch is that color${either ? ' · red, yellow and blue only from 2 of the same · two of orange, green, purple: either spot, your pick' : V.rev >= 3 ? ' · Olive, Slate and Russet (two of orange, green, purple) have no spot' : ''} · next-door colors${V.opts && V.opts.whiteClear ? ' or black' : ', white or black'} make no Canvas color</div>`
		+ `<div class="rp-guide-opp">💥 Clashes wipe a Pet out: <span>${dot('R')}${dot('G')}</span> <span>${dot('O')}${dot('B')}</span> <span>${dot('Y')}${dot('P')}</span> <span>${dot('W')}${dot('K')}</span>${V.rev >= 3 ? ` <span>${dot('W')}${dot('W')}</span> <span>${dot('K')}${dot('K')}</span>` : ''}</div>`;
}
function infoHtml(V) {
	const u = info && V.pets[info] ? info : sel && (sel.uid || sel.from);
	if (!u || !V.pets[u]) return colorGuide(V);
	const p = V.pets[u], d0 = R.petById(p.id), d = p.f && d0.alt ? d0.alt : d0;
	return `<h4>${esc(p.name)}${p.hidden ? ' <span class="muted">(hidden)</span>' : ''}</h4><div class="muted">by ${esc(p.by)} · ${esc(seatName(V, p.owner))}</div>${cardUrl(p.id, p.f) ? `<img class="rp-card-img" src="${cardUrl(p.id, p.f)}" alt="${esc(p.name)}: its card" draggable="false">` : ''}
		<div>Innate swatches: ${p.printed.map((c) => CN[c]).join(' + ')}</div><div>Blend now: ${p.colors.map((c) => CN[c]).join(' + ')} = ${cword(p.hue, p.shade)}</div>
		<div class="muted">${spotsOf(p).length > 1 ? 'Two secondaries: it can go to the ' + spotsOf(p).map((c) => CN[c]).join(' or ') + ' spot.' : spotsOf(p).length ? 'It can go to the ' + CN[spotsOf(p)[0]] + ' spot.' : 'No Canvas spot is that blend.'}</div>${powersHtml(V, p, d0)}${d.blurb ? '<div class="muted">' + esc(d.blurb) + '</div>' : ''}`;
}
const TYPE_NAME = { quick: 'Quick', constant: 'Constant', ifthen: 'If/Then' };
/** A power's banner, said: a blend's name and its 2 swatches ('OY' -> Saffron (orange + yellow)); one letter is a match
 *  played under the old rules (a single color). */
const bannerSay = (b) => (!b ? 'any blend' : b.length === 1 ? CN[b] : `${R.BLEND[b]} (${b[0] === b[1] ? '2 ' + CN[b[0]] : CN[b[0]] + ' + ' + CN[b[1]]})`);
const bannerPaint = (b) => (!b ? 'linear-gradient(90deg,#e8403a,#f5d02f,#3fb55a,#2f7fe0,#8e4fc9)' : b.length === 1 ? CH[b] : `linear-gradient(90deg,${CH[b[0]]} 50%,${CH[b[1]]} 50%)`);
/** A Pet's powers in the side panel: banner blend, type, on or off (an assumed banner or type is marked). */
function powersHtml(V, p, d0) {
	const list = p.powers;
	if (!list) return '';
	const one = (x) => `<div class="rp-power${x.on ? ' on' : ''}"><span class="rp-banner-dot" style="background:${bannerPaint(x.banner)}"></span><b>${esc(x.name)}</b> <span class="muted">${TYPE_NAME[x.type]} · ${bannerSay(x.banner)}${x.on ? ' · ON' : ''}${x.assumed ? ` · <i title="This power's card is not printed yet: the game assumes its ${x.assumed.join(' and ')}">assumed ${x.assumed.join(' + ')}</i>` : ''}</span><div>${esc(x.text)}</div></div>`;
	return `<div class="rp-powers">${list.map(one).join('')}${d0.alt && !p.f ? `<div class="muted">Transforms into ${esc(d0.alt.name)}.</div>` : ''}</div>`;
}
/** Would this Pet's move be free now (Shadow Sneak, Fly Around). */
const freeMoveV = (V, uid) => { const p = V.pets[uid]; return !!(p && p.powers && p.powers.some((x) => x.on && (x.key === 'shadowSneak' || x.key === 'flyAround' || (x.key === 'petalFly' && p.stacks.some((n) => n > 0)))) && !((V.used.free || []).includes(uid))); };
function hint(V, legal) {
	if (V.over) return V.over.winner ? (iWon(V) && playing() ? 'You win!' : winnerName(V) + ' ' + winVerb(V) + '.') : 'A draw.';
	if (M.kind === 'replay' || M.kind === 'spectate') return '';
	if (V.choice) return V.choice.seat === V.me ? V.choice.prompt : `Waiting: ${seatName(V, V.choice.seat)} is choosing for ${V.choice.name}`;
	if (V.pending) return V.pending.ask === V.me ? 'A throw is coming: use a Newspaper?' : `Waiting: ${seatName(V, V.pending.ask)} may block a throw`;
	if (V.cur !== V.me) return isPartner(V, V.cur) ? `Your partner ${seatName(V, V.cur)} is playing…` : `${seatName(V, V.cur)} is playing…`;
	if (sel && sel.k === 'card') return forPicked(V, legal, (a) => a.t === 'paint' || a.t === 'heal') ? 'Now pick a swatch on 1 of your Pets (green rings).' : 'That card cannot be painted now.';
	if (sel && sel.k === 'throw') return 'Throw it at which swatch? (green rings)';
	if (sel && sel.k === 'extra') return 'Put it on an open Palette spot.';
	if (sel && sel.k === 'pet') return legal.some((a) => a.t === 'move' && a.pet === sel.uid) ? 'Move it to the Canvas, or pick a yellow-ringed swatch to throw.' : 'A yellow-ringed swatch can be thrown.';
	return 'Pick a card to paint with, a Pet to move, or a yellow-ringed swatch to throw. C passes.';
}
/** After the view changed: the Newspaper question, the end, stars, the replay, the live push. */
function afterChange(V) {
	if (publisher && publisher.touch) publisher.touch();
	if (V.pending && V.pending.ask === V.me && (M.kind === 'local' || M.kind === 'online')) newspaperAsk(V);
	choiceAsk(V);
	if (V.over && !overShown && M.kind !== 'replay') { overShown = true; inkRain(R.WHEEL.map((c) => CH[c])); setTimeout(() => endScreen(V), 900); }
}
/** A Pet Power asks its owner something: every answer is a button (the last is often "Skip"). */
function choiceAsk(V) {
	const old = document.querySelector('.rp-modal-bg.rp-choice-bg');
	const mine = V.choice && V.choice.seat === V.me && V.choice.opts && (M.kind === 'local' || M.kind === 'online');
	const key = mine ? V.n + ':' + V.choice.prompt : '';
	if (old && old.dataset.key === key) return;
	if (old) old.remove();
	if (!mine || document.querySelector('.rp-modal-bg')) return;
	const bgEl = h('div', 'rp-modal-bg rp-choice-bg'), m = h('div', 'rp-panel rp-modal');
	bgEl.dataset.key = key;
	m.append(h('h3', '', '⚡ ' + esc(V.choice.name)), h('div', '', esc(V.choice.prompt)));
	const list = h('div', 'rp-choices');
	V.choice.opts.forEach((label, i) => list.appendChild(btn(esc(label), (i === V.choice.opts.length - 1 && /^(Skip|None|Leave it|Keep it|Stop throwing|Let it drop|Don't hide)$/.test(label) ? 'grey' : 'blue') + ' small b-choose b-choose-' + i, () => { bgEl.remove(); doAct({ t: 'choose', i }); })));
	m.appendChild(list); bgEl.appendChild(m); document.body.appendChild(bgEl);
	sound.play('holo1');
	focusFirst(bgEl);
}
// THE NEWSPAPER WINDOW (the game's maker, 2026-12-08): a Newspaper counters a Pet THROWING a color (never a painter
// painting a Pet), and the painter who holds one has 4 seconds to play it: after that the throw lands by itself.
const NEWS_MS = 4000;
let newsTimer = null;
function newspaperAsk(V) {
	if (document.querySelector('.rp-modal-bg')) return;
	const ms = (window.__rpets && window.__rpets.newsMs) || NEWS_MS;   // (newsMs: the tests shorten it)
	const me = V.players.find((p) => p.seat === V.me), news = me && me.hand && me.hand.find((c) => c.c === 'N');
	const pd = V.pending, tgt = V.pets[pd.to];
	const bgEl = h('div', 'rp-modal-bg'), m = h('div', 'rp-panel rp-modal');
	m.append(h('h3', '', 'A throw is coming!'), h('div', '', `${esc(seatName(V, pd.by))} threw ${cword(CH[pd.c], CN[pd.c])} at ${esc(whose(V, pd.to))} ${esc(tgt ? tgt.name : 'Pet')}.`));
	const row = h('div', 'rp-row');
	const done = (a) => { clearTimeout(newsTimer); newsTimer = null; bgEl.remove(); doAct(a); };
	if (news) row.appendChild(btn('Not so fast! 📰', 'red big b-paper', () => done({ t: 'paper', card: news.id })));
	row.appendChild(btn('Let it land', 'grey b-let', () => done({ t: 'let' })));
	const bar = h('div', 'rp-news-time', '<i></i>'); bar.title = `${Math.round(ms / 1000)} seconds to answer`;
	bar.firstChild.style.animationDuration = ms + 'ms';
	m.append(row, h('div', 'muted rp-news-say', `${Math.round(ms / 1000)} seconds to answer, then it lands.`), bar); bgEl.appendChild(m); document.body.appendChild(bgEl);
	clearTimeout(newsTimer);
	newsTimer = setTimeout(() => { newsTimer = null; if (bgEl.isConnected) { bgEl.remove(); doAct({ t: 'let' }); } }, ms);
	focusFirst(bgEl);
}

// ------------------------------------------------------------------ the end
function endScreen(V) {
	if (M.kind === 'local' && M.mode === 'learn') { learnEnd(V); return; }
	const won = iWon(V);
	let earned = 0, claim = null;
	if (!paid && (M.kind === 'local' || M.kind === 'online')) {
		paid = true;
		SV.recordMatch(won);
		if (won) {
			// STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs). What this win is worth is worked out
			// here only to be SHOWN; the server referees the match's record and pays (claimStars), or already has (online).
			if (M.kind === 'online') earned = ONLINE_WIN;
			else { const st = M.stage && SOLO.stageById(M.stage), cleared = SV.pathCleared(); earned = SOLO.winStars(M.mode, M.setup.seats.filter((s, i) => s.cpu && !isAlly(V, R.SEATS[i])).map((s) => s.cpu), st, cleared); if (st) SV.markCleared(st.id); }   // (the Rivals' levels: a Tag-Team partner adds nothing)
			claim = M.kind === 'online' ? { online: true } : { recipe: { setup: M.setup, actions: M.actions.slice() }, mode: M.mode === 'path' ? 'path' : 'quick', stage: M.stage || null };
		}
		if (M.kind === 'local') SV.clearRun();
	}
	const recipe = M.kind === 'local' ? { setup: M.setup, actions: M.actions } : M.recipe || null;
	const param = recipe ? SV.packReplay(recipe) : M.kind === 'spectate' ? M.replay || null : null;
	if (param && (M.kind === 'local' || M.kind === 'online')) SV.addReplay({ p: param, won, how: V.over.how, players: V.players.map((p) => p.name), turns: V.turn });
	if (publisher) { const p = publisher; publisher = null; if (p.endRun) p.endRun(); setTimeout(() => p.finish({ won, replay: param }).catch(() => {}), 1200); }
	const how = { canvas: '3 Pets on the Canvas', wipe: V.teams ? 'every Rival Pet wiped out' : 'every Rival wiped out', covered: 'no Rival Pets left in play', deck: 'a Rival ran out of cards', stalemate: 'a stalemate', concede: 'a Rival left', rainbow: 'Rainbow World: all 6 rainbow colors in hand' }[V.over.how] || V.over.how;
	const bgEl = h('div', 'rp-modal-bg rp-end-bg'), m = h('div', 'rp-panel rp-modal rp-end' + (won && playing() ? ' won' : ''));
	m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'The match is over');
	m.append(h('h3', '', V.over.winner ? (won && playing() ? (V.teams ? 'You and ' + esc(teamName(V, V.over.winners.filter((s) => s !== V.me))) + ' win!' : 'You win!') : esc(winnerName(V)) + ' ' + winVerb(V)) : 'A draw'), h('div', 'muted', esc(how) + ` · turn ${V.turn}`));
	m.appendChild(winnersRow(V));
	const packLine = () => { const old = m.querySelector('.rp-end-pack'); if (old) old.remove(); if (!playing() && M && M.kind !== 'local' && M.kind !== 'online') return; if (M && M.mode === 'learn') return; const have = Stars.stars(), need = COL.PACK_COST - have, free = signedIn() && COL.freePack(colNow()); const pk = h('div', 'rp-end-pack' + (need <= 0 || free ? ' is-ready' : '')); pk.innerHTML = `<div class="rp-end-packbar" role="img" aria-label="${Math.min(have, COL.PACK_COST)} of ${COL.PACK_COST} stars for a pack"><i style="width:${Math.min(100, have / COL.PACK_COST * 100).toFixed(0)}%"></i></div><span>${free ? 'Your free pack is waiting!' : need <= 0 ? `You can open a pack (${COL.PACK_COST} ★)!` : `${need} ★ more for a pack`}</span>`; const at = m.querySelector('.rp-end-stars'); if (at) at.after(pk); else m.querySelector('.rp-row').before(pk); if ((need <= 0 || free) && !m.querySelector('.b-end-packs')) { const b = btn('Open a pack', 'orange b-end-packs', () => { bgEl.remove(); packsScreen(); }); m.querySelector('.b-menu-end').before(b); } };
	const starLine = claim ? h('div', 'gold rp-end-stars is-waiting', signedIn() ? `+${earned} ★ …` : `Sign in (the top bar) to earn stars: this win was worth ${earned} ★`) : null;
	if (starLine) { starLine.setAttribute('role', 'status'); if (!signedIn()) starLine.classList.add('is-guest'); m.appendChild(starLine); }
	const row = h('div', 'rp-row');
	if (param) row.appendChild(btn('Watch the replay', 'blue b-watch', () => { location.href = SV.replayUrl(param); }));
	if (M.kind === 'spectate') { /* (a watcher: the replay, or the menu) */ }
	else if (M.kind === 'online') row.appendChild(btn('Back to the lobby', 'green b-lobby', () => { bgEl.remove(); lobbyScreen(); }));
	else if (M.mode === 'path') row.appendChild(btn("Painter's Path", 'green b-again', () => { bgEl.remove(); pathScreen(); }));
	else row.appendChild(btn('Play again', 'green b-again', () => { bgEl.remove(); quickSetup(); }));
	row.appendChild(btn('Main menu', 'grey b-menu-end', () => { bgEl.remove(); menu(); }));
	m.appendChild(row); bgEl.appendChild(m); document.body.appendChild(bgEl);
	if (M.kind === 'local' || M.kind === 'online') packLine();   // (what the stars are for: how far the next pack is)
	if (claim && signedIn()) claimStars(claim).then((r) => {
		if (!starLine.isConnected) return;
		starLine.classList.remove('is-waiting');
		if (r.error) { starLine.classList.add('is-refused'); starLine.textContent = r.offline ? `No stars yet: ${r.error}` : `No stars for this match: ${r.error}`; }
		else starLine.textContent = r.already && !r.paid ? `${Stars.stars()} ★ in your star wallet (this win was already paid)` : `+${r.paid} ★ · ${Stars.stars()} in your star wallet`;
		packLine();
	});
	sound.play(won && playing() ? 'win' : 'crumpleLong1');
	focusFirst(bgEl);
}
/** The end's picture: the winner's Pets that are on the Canvas (or, won another way, in play), as the maker's cards. */
function winnersRow(V) {
	const row = h('div', 'rp-end-pets');
	const seats = V.over.winners && V.over.winners.length ? V.over.winners : V.over.winner ? [V.over.winner] : [];
	if (!seats.length) return row;
	const onCanvas = R.WHEEL.map((c) => V.canvas[c][V.canvas[c].length - 1]).filter((u) => u && seats.includes(V.pets[u].owner));
	const inPlay = V.players.filter((P) => seats.includes(P.seat)).flatMap((P) => P.palette.map((st) => st[st.length - 1]).filter(Boolean));
	const list = (onCanvas.length ? onCanvas : inPlay).slice(0, 4);
	list.forEach((u, i) => {
		const p = V.pets[u], url = cardUrl(p.id, p.f), el = h('div', 'rp-end-pet', url ? '' : petPic(p.id, R.petById(p.id) ? R.petById(p.id).n : 0, p.f, p.hue));
		if (url) el.style.backgroundImage = `url("${url}")`;
		el.dataset.uid = u; el.title = `${p.name} by ${p.by}`; el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${p.name}, ${p.shade}`);
		el.style.setProperty('--hue', p.hue || '#ffd23f'); el.style.setProperty('--tilt', ((i - (list.length - 1) / 2) * 5) + 'deg'); el.style.setProperty('--i', i);
		row.appendChild(el);
	});
	return row;
}
function learnEnd(V) {
	const won = iWon(V);
	if (won) SV.markLearned();
	const bgEl = h('div', 'rp-modal-bg rp-learn-end rp-end-bg'), m = h('div', 'rp-panel rp-modal rp-end' + (won ? ' won' : ''));
	m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'The lesson is over');
	m.append(h('h3', '', won ? 'You win! You can play.' : 'The lesson is over'), h('div', '', esc(won ? LEARN.DONE : 'You can take it again from the menu.')), winnersRow(V));
	const row = h('div', 'rp-row');
	row.appendChild(btn('Play a Quick Match', 'green b-again', () => { bgEl.remove(); quickSetup(); }));
	if (!won) row.appendChild(btn('The lesson again', 'blue b-learn-again', () => { bgEl.remove(); startLearn(); }));
	row.appendChild(btn('Main menu', 'grey b-menu-end', () => { bgEl.remove(); menu(); }));
	m.appendChild(row); bgEl.appendChild(m); document.body.appendChild(bgEl);
	sound.play(won ? 'win' : 'crumpleLong1');
	focusFirst(bgEl);
}
/**
 * A win is sent to the server to be paid (server/starpay.mjs): the server referees the match's record, the computer
 * painters' moves too, and pays the account. An online win was paid when the server ended the match: its wallet is
 * fetched. -> { paid, already } or { error }. Nothing is counted on this device.
 */
/** The seed of a match that pays: the SERVER's (signed in; server/starpay.mjs). A guest's, or with no network, is the time:
 *  the match plays the same and pays nothing. */
async function paidSeed() {
	if (signedIn()) { const r = await acctCall('stars-seed', { game: 'rpets' }); if (r && typeof r.seed === 'string' && r.seed) return r.seed; }
	return Date.now().toString(36);
}
async function claimStars(c) {
	const r = c.online ? await acctCall('stars-earned') : await acctCall('stars-earn', { game: 'rpets', recipe: c.recipe, mode: c.mode, stage: c.stage });
	if (r.error) return { error: r.error, offline: /offline|did not answer/.test(r.error) };
	if (r.wallet) { Stars.absorb(r.wallet); showStars(); }
	for (const id of r.cleared || []) SV.markCleared(id);   // (the Path's stages the account has cleared: this device learns them)
	return c.online ? { paid: ONLINE_WIN, already: false } : { paid: r.paid || 0, already: !!r.already };
}

// ------------------------------------------------------------------ the field menu
function fieldMenu() {
	if (document.querySelector('.rp-modal-bg')) return;
	const bgEl = h('div', 'rp-modal-bg'), m = h('div', 'rp-panel rp-modal');
	m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Menu');
	m.appendChild(h('h3', '', 'Menu'));
	const row = h('div', 'rp-row');
	row.append(btn('Resume', 'green b-resume-m', () => { bgEl.remove(); const V = V_(); if (V) choiceAsk(V); }), btn('How to play', 'grey b-howto-m', () => { bgEl.remove(); const back = () => refresh(true); howTo(back); }),
		btn('Options', 'grey b-look-m', () => { bgEl.remove(); lookScreen(() => { const V = V_(); if (V) { render(V); choiceAsk(V); } }); }), btn(M && M.kind === 'online' ? 'Leave the match' : 'Give up', 'red b-giveup', () => { bgEl.remove(); giveUp(); }), btn('Main menu', 'grey b-menu-m', () => { bgEl.remove(); if (M && M.kind === 'local' && !M.S.over && M.mode !== 'learn') toast('Your match waits under Continue'); menu(); }));
	m.appendChild(row); bgEl.appendChild(m); document.body.appendChild(bgEl);
	bgEl.addEventListener('click', (e) => { if (e.target === bgEl) { bgEl.remove(); const V = V_(); if (V) choiceAsk(V); } });
	focusFirst(bgEl);
}
function giveUp() {
	if (!M) return;
	if (M.kind === 'local') { if (!M.S.over) localAct(M.seat, { t: 'concede' }); }
	else if (M.kind === 'online') { net.call('rpvp-leave', { pv: RPVP, id: M.lid }).catch(() => {}); }
}

// ------------------------------------------------------------------ live: friends watch (publish-rpets) and bets
function startBroadcast() {
	stopPublisher();
	if (MODE !== 'normal' || !net || !net.isLoggedIn()) return;
	// (the end is HELD when it happens: its last push goes out after the player may be on the menu or in a new match,
	// so it must not read the table then; Pair of Pears learned this the hard way)
	let ended = null;
	const live = () => (M && (M.kind === 'local' || M.kind === 'online') ? V_() : null);
	const view = () => (ended ? ended.view : live());
	const label = () => { if (ended) return ended.label; const V = view(); if (!V) return 'Rainbow Pets'; if (V.over) return V.over.winner ? (V.over.winners && V.over.winners.length ? V.over.winners.map((s) => V.players.find((p) => p.seat === s).name).join(' & ') : seatName(V, V.over.winner)) + ' won' : 'A draw';
		if (V.teams) return `Turn ${V.turn} · ` + V.teams.map((t) => t.map((s) => V.players.find((p) => p.seat === s).name).join(' & ') + ` ${V.players.find((p) => p.seat === t[0]).sideOnCanvas}/3`).join(' · ');
		return `Turn ${V.turn} · ` + V.players.filter((p) => !p.out).map((p) => `${p.name} ${p.onCanvas}/3`).join(' · '); };
	// (spectator bets, server/bets.mjs MARK.rpets: the match is its seed; betting closes at turn 4; my win wins)
	const bet = () => { if (ended) return ended.bet; const V = view(); if (!V) return null; return { run: String(V.seed), prog: V.turn, res: V.over ? (iWon(V) ? 'win' : V.over.winner ? 'lose' : 'draw') : null }; };
	publisher = net.startPublisher(view, label, { bet });
	publisher.endRun = () => { const V = live(); if (ended || !V) return; const lb = label(); ended = { view: JSON.parse(JSON.stringify(V)), label: lb, bet: { run: String(V.seed), prog: V.turn, res: V.over && V.over.winner ? (iWon(V) ? 'win' : 'lose') : 'draw' } }; };
}
function stopPublisher() { if (publisher) { try { publisher.stop(); } catch (e) { /* gone */ } publisher = null; } }

// ------------------------------------------------------------------ online (server/rpets_pvp.mjs)
const RPVP = 1;   // (server/rpets_pvp.mjs RPVP_PROTOCOL)
let lobby = null, pollT = null;
function stopOnline() { clearTimeout(pollT); pollT = null; }
async function onlineScreen() {
	if (!net || !net.isLoggedIn()) { screen('Play Online', [h('div', 'rp-panel rp-online-guest', '<h3>Play your friends</h3><ul><li><b>Sign in</b> with the top bar (it is free).</li><li>Make a match and send its <b>5-letter code</b> to 1 to 3 friends, or join theirs.</li><li>Each painter brings a team of 6 of their own Pets. Empty seats can be computers. <b>Tag-Team</b> is 2 against 2.</li><li>The server deals and keeps every hand secret.</li><li>A win pays <b>' + ONLINE_WIN + ' ★</b>.</li></ul>'), btn('Back', 'grey b-back', menu)]); return; }
	const r = await net.call('rpvp-mine', { pv: RPVP }).catch(() => ({}));
	if (r && r.lobby) { lobby = r.lobby; lobbyScreen(); return; }
	const o = { size: 2, cpus: 0, level: 'normal', opts: {}, tag: false, split: 'together' };
	const box = h('div', 'rp-panel');
	const sizeRow = h('div', 'rp-row rp-chooser'), cpuRow = h('div', 'rp-row rp-chooser');
	const draw = () => {
		sizeRow.innerHTML = '<span>Painters: </span>'; cpuRow.innerHTML = '<span>Computer seats: </span>';
		for (const n of [2, 3, 4]) sizeRow.appendChild(btn(n + '', 'grey small b-size-' + n + (o.size === n && !o.tag ? ' on' : ''), () => { o.size = n; o.tag = false; o.cpus = Math.min(o.cpus, n - 1); draw(); }));
		sizeRow.appendChild(btn('Tag-Team 2v2', 'grey small b-tag' + (o.tag ? ' on' : ''), () => { o.tag = true; o.size = 4; draw(); }));
		if (o.tag) for (const [v, t] of [['together', 'Friends together'], ['apart', 'Friends against each other']]) sizeRow.appendChild(btn(t, 'grey small b-split-' + v + (o.split === v ? ' on' : ''), () => { o.split = v; draw(); }));
		for (let n = 0; n < o.size; n++) cpuRow.appendChild(btn(n + '', 'grey small b-cpus-' + n + (o.cpus === n ? ' on' : ''), () => { o.cpus = n; draw(); }));
	};
	draw();
	box.append(sizeRow, cpuRow, h('div', 'muted', 'Optional rules:'), optionsBox(o.opts));
	const row = h('div', 'rp-row');
	row.append(btn('Make a match', 'green b-create', () => teamPicker('Your team', async (team) => {
		const res = await net.call('rpvp-create', { pv: RPVP, size: o.size, cpus: o.cpus, level: o.level, opts: o.opts, team, ...(o.tag ? { tag: true, split: o.split } : {}) }).catch((e) => ({ error: String(e && e.message || e) }));
		if (res.error) { toast(res.error); onlineScreen(); return; }
		lobby = res.lobby; lobbyScreen();
	}, { back: onlineScreen, startLabel: 'Make the match' })),
	btn('Join with a code', 'blue b-join', async () => {
		const code = await askText({ title: 'The 5-letter match code', maxLength: 5, upper: true, charset: 'code' });
		if (!code) return;
		teamPicker('Your team', async (team) => {
			const res = await net.call('rpvp-join', { pv: RPVP, code: code.trim().toUpperCase(), team }).catch((e) => ({ error: String(e && e.message || e) }));
			if (res.error) { toast(res.error); onlineScreen(); return; }
			lobby = res.lobby; lobbyScreen();
		}, { back: onlineScreen, startLabel: 'Join' });
	}), btn('Back', 'grey b-back', menu));
	screen('Play Online', [box, row]);
}
function lobbyScreen() {
	if (!lobby) { onlineScreen(); return; }
	M = null;
	const me = net.myName(), isHost = lobby.host === me, mine = lobby.players.find((p) => p.name === me);
	const list = h('div', 'rp-panel', `<div class="rp-banner">Code: <b style="font-size:30px;letter-spacing:.12em">${esc(lobby.code)}</b> · ${lobby.tag ? 'Tag-Team 2v2 (' + (lobby.split === 'apart' ? 'friends against each other' : 'friends together') + ')' : lobby.size + ' players'}${lobby.cpus ? ' (' + lobby.cpus + ' computer)' : ''}${Object.keys(lobby.opts).length ? ' · ' + Object.keys(lobby.opts).map((k) => esc(R.OPTIONS[k].name)).join(', ') : ''}</div>`);
	for (const p of lobby.players) list.appendChild(h('div', '', `${esc(p.name)}${p.name === lobby.host ? ' (host)' : ''} · ${p.team} Pets · ${p.ready ? '✓ ready' : 'not ready'}${p.away ? ' · away' : ''}`));
	for (let i = 0; i < lobby.cpus; i++) list.appendChild(h('div', 'muted', 'A computer painter'));
	const open = lobby.size - lobby.cpus - lobby.players.length;
	if (open > 0) list.appendChild(h('div', 'muted', `Waiting for ${open} more: share the code`));
	if (lobby.tag) {   // (who partners whom: the server seats them the same way, server/rpets_pvp.mjs tagSeats)
		const order = lobby.split === 'apart' ? [0, 2, 1, 3] : [0, 1, 2, 3], slots = [null, null, null, null];
		for (let i = 0; i < 4 - lobby.cpus; i++) slots[order[i]] = lobby.players[i] ? lobby.players[i].name : 'an open seat';   // (an open seat is a friend still to come)
		for (let i = 0; i < 4; i++) if (!slots[i]) slots[i] = 'a computer';
		const nm = (x) => esc(x || 'an open seat');
		list.appendChild(h('div', 'rp-banner rp-teams', `Team 1: <b>${nm(slots[0])} & ${nm(slots[1])}</b> · Team 2: <b>${nm(slots[2])} & ${nm(slots[3])}</b>`));
	}
	const row = h('div', 'rp-row');
	if (isHost && lobby.tag) row.appendChild(btn(lobby.split === 'apart' ? 'Friends together' : 'Friends against each other', 'grey small b-split', async () => { const r = await net.call('rpvp-update', { pv: RPVP, id: lobby.id, split: lobby.split === 'apart' ? 'together' : 'apart' }).catch(() => ({})); if (r.lobby) { lobby = r.lobby; lobbyScreen(); } }));
	if (!isHost && mine) row.appendChild(btn(mine.ready ? 'Not ready' : 'Ready', mine.ready ? 'grey b-unready' : 'green b-ready', async () => { const r = await net.call('rpvp-update', { pv: RPVP, id: lobby.id, ready: !mine.ready }).catch(() => ({})); if (r.lobby) { lobby = r.lobby; lobbyScreen(); } }));
	if (isHost) { const s = btn('Start', 'green b-start-online', async () => { const r = await net.call('rpvp-start', { pv: RPVP, id: lobby.id }).catch((e) => ({ error: String(e) })); if (r.error) toast(r.error); else { lobby = r.lobby; poll(); } }); row.appendChild(s); }
	row.appendChild(btn('Leave', 'red b-leave', async () => { await net.call('rpvp-leave', { pv: RPVP, id: lobby.id }).catch(() => {}); lobby = null; stopOnline(); menu(); }));
	screen('Online match', [list, row]);
	poll();
}
async function poll() {
	stopOnline();
	if (!lobby) return;
	const r = await net.call('rpvp-sync', { pv: RPVP, id: lobby.id, n: M && M.kind === 'online' ? M.n : -1 }).catch(() => null);
	if (r && r.lobby) lobby = r.lobby;
	if (r && r.error && r.closed) { lobby = null; toast('That match is closed'); menu(); return; }
	// (a finished match is shown only to a page that was in it: back in the lobby, the last match stays over and done)
	if (r && r.match && !(r.match.over && (!M || M.kind !== 'online' || M.mid !== r.match.mid))) takeMatch(r.match);
	else if (r && r.lobby && (!M || M.kind !== 'online') && !document.querySelector('.rp-picker')) redrawLobby();
	pollT = setTimeout(poll, M && M.kind === 'online' && M.V && M.V.toAct === M.seat ? 3000 : 1500);
}
let lobbyStamp = '';
function redrawLobby() { const s = JSON.stringify(lobby); if (s === lobbyStamp) return; lobbyStamp = s; if (!M) { clearTimeout(pollT); lobbyScreen(); } }
function takeMatch(m) {
	if (!M || M.kind !== 'online' || M.mid !== m.mid) { M = { kind: 'online', lid: lobby.id, mid: m.mid, seat: m.seat, V: null, n: -1, recipe: null }; lastLogN = -1; flownN = -1; feedLines.length = 0; overShown = false; paid = false; startBroadcast(); }
	M.n = m.n;
	if (m.recipe) M.recipe = m.recipe;
	if (m.view) { M.V = m.view; refresh(); }
}
async function onlineAct(a) {
	const r = await net.call('rpvp-act', { pv: RPVP, id: M.lid, n: -1, a }).catch((e) => ({ error: String(e && e.message || e) }));
	if (r && r.match) takeMatch({ ...r.match, view: r.match.view || null });
	return (r && (r.refused || r.error)) || null;
}

// ------------------------------------------------------------------ replays
function replaysScreen() {
	const list = h('div', 'rp-replays');
	const rs = SV.listReplays();
	if (!rs.length) list.appendChild(h('div', 'muted', 'No matches yet. A finished match is kept here (the last 10).'));
	for (const r of rs) list.appendChild(btn(`${r.won ? '🏆' : '·'} ${esc(r.players.join(' vs '))} <small>${esc(r.how)} · turn ${r.turns} · ${new Date(r.when).toLocaleDateString()}</small>`, 'grey rp-stage b-rp-open', () => { location.href = SV.replayUrl(r.p); }));
	screen('Replays', [list, btn('Back', 'grey b-back', menu)]);
}
const RP = { k: 0, total: 0, playing: false, timer: null, speed: 1 };
function startReplay() {
	if (!REPLAY || !R.newMatch(REPLAY.setup)) { screen('Replay', [h('div', 'rp-credit', 'That replay could not be read.'), btn('Main menu', 'grey b-home', () => { location.href = '/rainbowpets/'; })]); return; }
	RP.total = REPLAY.actions.length;
	M = { kind: 'replay', S: null, setup: REPLAY.setup, actions: REPLAY.actions, seat: null };
	goReplay(clipStart(RP.total) || 0);
	window.__rpets.replayTo = (k) => goReplay(k);
	window.__rpets.replayTotal = RP.total;
	window.__rpets.replayAt = () => RP.k;
}
function goReplay(k) {
	RP.k = Math.max(0, Math.min(RP.total, k));
	M.S = R.replay({ setup: REPLAY.setup, actions: REPLAY.actions }, RP.k);
	lastLogN = -1; flownN = -1; feedLines.length = 0;
	const V = R.view(M.S, null);
	for (const e of V.log) { const l = say(V, e); if (l) feedLines.unshift({ text: l, c: e.c || null, t: e.t }); }
	lastLogN = V.n;
	render(V);
}
function replayBar() {
	const bar = h('div', 'rp-replay-bar rp-panel');
	const tick = () => { if (!RP.playing) return; if (RP.k >= RP.total) { RP.playing = false; render(R.view(M.S, null)); return; } goReplay(RP.k + 1); RP.timer = setTimeout(tick, 900 / RP.speed); };
	bar.append(btn('⏮', 'grey small b-rp-start', () => goReplay(0)), btn('◀', 'grey small b-rp-back', () => goReplay(RP.k - 1)),
		btn(RP.playing ? '⏸ Pause' : '▶ Play', 'green small b-rp-play', () => { RP.playing = !RP.playing; clearTimeout(RP.timer); if (RP.playing) tick(); else render(R.view(M.S, null)); }),
		btn('▶|', 'grey small b-rp-step', () => goReplay(RP.k + 1)), btn('×' + RP.speed, 'orange small b-rp-speed', () => { RP.speed = RP.speed >= 8 ? 1 : RP.speed * 2; render(R.view(M.S, null)); }),
		btn('🔗 Moment', 'grey small b-rp-clip', async () => { await copyClip(RP.k); toast('Link to this moment copied'); }),
		h('span', 'rp-banner', `Replay · move ${RP.k} / ${RP.total}`));
	return bar;
}

// ------------------------------------------------------------------ spectating
let specStatus = '';
const SPEC_WORDS = { connecting: 'connecting', live: 'live', 'not-live': 'not playing right now', full: 'too many watching', over: 'the match is over', forbidden: 'only their friends can watch', login: 'sign in to watch', offline: 'offline, retrying' };
/** The replay's link can reach a watcher after their end screen opened: then its Watch button is added there. */
function offerWatch() {
	const m = document.querySelector('.rp-modal-bg .rp-modal');
	if (!m || !m.querySelector('.b-menu-end') || m.querySelector('.b-watch') || !M || !M.replay) return;
	const p = M.replay, row = m.querySelector('.rp-row');
	if (row) row.prepend(btn('Watch the replay', 'blue b-watch', () => { location.href = SV.replayUrl(p); }));
}
function startSpectating() {
	M = { kind: 'spectate', V: null, seat: null };
	screen('', [h('div', 'rp-credit', `Waiting for <b>${esc(SPECTATE)}</b>'s match…`)]);
	if (!net) return;
	let spec = null;
	const go = () => {
		spec = net.startSpectate(SPECTATE, {
			onSnapshot: (snap, meta) => {
				if (!snap || snap.game !== 'rpets') return;
				// (a new match by the same player: its own feed, and its own end screen)
				if (!M.V || M.V.seed !== snap.seed) { lastLogN = -1; flownN = -1; feedLines.length = 0; overShown = false; M.replay = null; const m = document.querySelector('.rp-modal-bg'); if (m) m.remove(); }
				if (meta && meta.replay) { M.replay = meta.replay; offerWatch(); }
				M.V = snap; refresh();
			},
			onStatus: (st, inf) => { specStatus = SPEC_WORDS[st] || ''; if (st === 'over' && inf && inf.replay) { M.replay = inf.replay; offerWatch(); } if (st === 'over') setTimeout(() => { if (spec) spec.stop(); go(); }, 6000); if (M.V) render(M.V); },
		});
	};
	go();
}

// ------------------------------------------------------------------ keyboard + controller + focus ring
let focusSel = null;
const navEls = (root = document) => { const m = document.querySelector('.rp-modal-bg'); const base = m || root; return [...base.querySelectorAll('button:not([disabled]), .rp-sym.is-target, .rp-sym.is-src')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.closest('[hidden]') && !e.closest('#mp-topbar'); }); };
function setFocus(el) { for (const e of document.querySelectorAll('[data-focus]')) e.removeAttribute('data-focus'); if (!el) { hideOutcome(); return; } el.setAttribute('data-focus', ''); { const s = el.classList.contains('rp-sym') && el.classList.contains('is-target') ? el : el.classList.contains('is-target') && el.querySelectorAll ? (el.querySelectorAll('.rp-sym.is-target').length === 1 ? el.querySelector('.rp-sym.is-target') : null) : null; if (s) showOutcome(s); else hideOutcome(); } el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); focusSel = keyOf(el); try { el.focus({ preventScroll: true }); } catch (e) { /* not a thing that takes the focus */ } }   // (the ring is the page's real focus: a screen reader reads what it lands on)
const keyOf = (el) => (el.dataset.sym ? `.rp-sym[data-sym="${el.dataset.sym}"]` : el.dataset.card ? `.rp-card[data-card="${el.dataset.card}"]` : el.dataset.uid ? `[data-uid="${el.dataset.uid}"]` : el.dataset.spot != null ? `.rp-open[data-spot="${el.dataset.spot}"]` : el.className.split(' ').find((c) => c.startsWith('b-')) ? '.' + el.className.split(' ').find((c) => c.startsWith('b-')) : null);
function focusEl(q) { const el = q && document.querySelector(q); if (el) setFocus(el); }
function focusFirst(root) { if (!padUsed) return; const els = navEls(root || document); if (els.length) setFocus(els[0]); }
function restoreFocus() { if (!padUsed) return; const el = focusSel && document.querySelector(focusSel); if (el && navEls().includes(el)) setFocus(el); else focusFirst(); }
let padUsed = false;
function onAction(action, o = {}) {
	if (o.repeat && (action === 'confirm' || action === 'cancel')) return true;
	const els = navEls(), cur = document.querySelector('[data-focus]');
	if (['up', 'down', 'left', 'right'].includes(action)) {
		padUsed = true;
		if (!cur || !els.includes(cur)) { if (els.length) setFocus(els[0]); return true; }
		const rects = els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
		const j = spatialNext(rects, els.indexOf(cur), action);
		if (j >= 0) setFocus(els[j]);
		return true;
	}
	if (action === 'confirm') { padUsed = true; if (cur && els.includes(cur)) cur.click(); else if (els.length) setFocus(els[0]); return true; }
	if (action === 'cancel') {
		const m = document.querySelector('.rp-modal-bg');
		if (m && !m.querySelector('.b-paper, .b-let, .b-watch, .b-choose')) { m.remove(); return true; }
		if (sel) { sel = null; const V = V_(); if (V) render(V); return true; }
		const back = document.querySelector('.b-back'); if (back) { back.click(); return true; }
		return false;
	}
	if (action === 'secondary') { const p = document.querySelector('.b-pass:not([disabled])'); if (p) p.click(); return true; }
	if (action === 'menu') { if (M && (M.kind === 'local' || M.kind === 'online')) fieldMenu(); return true; }
	if (action === 'context') { if (cur && cur.dataset.uid) { info = cur.dataset.uid; const V = V_(); if (V) render(V); } return true; }
	return false;
}

// ------------------------------------------------------------------ boot
window.__rpets = { ready: false, R, editions: () => EDITIONS.stats(), ink: inkStats, inkSet, lookFx: lookStats, get M() { return M; }, view: () => V_(), act: (a) => doAct(a), wallet: () => Stars.stars(), menu, startLocal, startLearn, paidSeed, packs: () => packsScreen(), syncCollection: (f) => syncCollection(f), signedIn: () => signedIn(), collection: () => collectionScreen(), gallery: () => galleryScreen(), teams: () => teamsScreen(), savedTeams: () => teamsNow(), wearOf: (id) => wearNow(id), col: () => ({ counts: COL.counts(colNow()), pets: COL.ownedPets(colNow()), free: COL.freePack(colNow()), opened: COL.packsOpened(colNow()), raw: colNow(), signedIn: signedIn() }), look: () => SV.look(), petSay: (uid) => { const V = V_(); return V && V.pets[uid] ? petSay(V, V.pets[uid]) : null; }, learn: () => (M && M.learn ? { step: M.learn.step, id: (learnStep() || {}).id || 'done', nudges: M.learn.nudges } : null), refresh: () => refresh(), get sel() { return sel; }, get stains() { return stains.map((s) => ({ ...s })); }, outcome: (uid, k) => { const V = V_(); return V ? outcomeOf(V, uid, k) : null; }, get drag() { return drag ? { kind: drag.kind, id: drag.id, on: drag.on, target: !!drag.target } : null; }, sounds: () => paintLog() };
(async function boot() {
	applyLook();
	await loadFont().catch(() => {});
	try { net = await import('./net.js'); } catch (e) { net = null; }
	document.getElementById('boot-loading').remove();
	// (a signed-in player's wallet is the account's: stars won on another device show here from the start)
	if (net && net.isLoggedIn()) Stars.sync((a, b) => net.call(a, b)).then(() => { const w = document.getElementById('rp-stars'); if (w) w.textContent = Stars.stars(); }).catch(() => {});
	window.__rpetsInput = startInput({ onAction, pad: true });
	addEventListener('pointerdown', () => { padUsed = false; for (const e of document.querySelectorAll('[data-focus]')) e.removeAttribute('data-focus'); }, true);
	if (MODE === 'replay') startReplay();
	else if (MODE === 'spectate') startSpectating();
	else menu();
	window.__rpets.ready = true;
})();
