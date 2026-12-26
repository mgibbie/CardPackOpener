// rainbowpets_play.js — every Pet Power of the RAINBOW PETS wiki, PLAYED on the game's own rules (rainbowpets/js/rules.js): a table
// is set, the power's cause happens, and what the frames and their captions say is what the engine did. No page here: a node
// test (overworld/tests/designwiki_rainbowpets_test.mjs) plays them all and checks each power went off.
import * as R from '../../rainbowpets/js/rules.js';

/** Who sits beside the Pet a page is about. Each has powers that stay out of the way of these scenes. */
const MATES = ['p22', 'p25', 'p15', 'p16', 'p4'], FOES = ['p55', 'p62', 'p59', 'p8', 'p51', 'p17'], SUBS = ['p20', 'p53', 'p12'];
/** The Pet a page is about (its painter: you). */
export const ME = 'a5';
const CN = (c) => (c === 'N' ? 'Newspaper' : R.COLOR_NAME[c]);
const top = (st) => st[st.length - 1];
const P_ = (S, seat) => S.players.find((p) => p.seat === seat);
const name = (S, u) => R.petData(S, u).name;
const n1 = (k, w) => `${k === 1 ? '1' : k} ${w}${k === 1 ? '' : 's'}`;

// ---------------------------------------------------------------- setting a table
function lift(S, u) { for (const st of [...S.players.flatMap((p) => [...p.palette, p.extra, p.wiped]), ...Object.values(S.canvas)]) { const i = st.indexOf(u); if (i >= 0) st.splice(i, 1); } }
function put(S, u, where) {
  lift(S, u);
  const P = P_(S, S.pets[u].owner);
  if (where === 'extra') P.extra.push(u);
  else if (where === 'wiped') P.wiped.push(u);
  else if (where === 'palette') P.palette[Math.max(0, P.palette.findIndex((st) => !st.length))].push(u);
  else S.canvas[where].push(u);
}
/** A card of this color out of a painter's deck. */
function pull(S, seat, c) { const D = P_(S, seat).deck, i = D.findIndex((x) => S.cards[x].c === c); if (i < 0) throw new Error(`no ${c} left in ${seat}'s deck`); return D.splice(i, 1)[0]; }
/** The paint a Pet needs to be this blend: ['R', null] (null: its printed swatch already is). The fewest colors. */
function toBlend(S, u, banner) {
  const c = R.petData(S, u).c, ways = [[banner[0], banner[1]], [banner[1], banner[0]]].map((w) => w.map((x, k) => (x === c[k] ? null : x)));
  return ways.sort((x, y) => x.filter(Boolean).length - y.filter(Boolean).length)[0];
}
const ink = (S, u, two) => { const seat = S.pets[u].owner; [...two].forEach((c, k) => { if (c && c !== '-') S.pets[u].slots[k].push(pull(S, seat, c)); }); };
/** Which powers are on already, so only a change sets one off. */
function mark(S) { for (const u of Object.keys(S.pets)) { let on = 0; const [a, b] = R.colorsOf(S, u); (R.petData(S, u).powers || []).forEach((p, k) => { if (R.inPlay(S, u) && (!p.banner || p.banner === R.blendKey(a, b))) on |= 1 << k; }); S.pw.prev[u] = on; } }

function table(id, side, sp) {
  const used = new Set([id, ...Object.values(sp.foes || {})]), subs = SUBS.filter((x) => !used.has(x)), team = (l) => l.map((x) => (used.has(x) ? subs.shift() : x));
  const a = [...team(MATES), id], b = team(FOES);
  for (const [u, x] of Object.entries(sp.foes || {})) (u[0] === 'a' ? a : b)[+u[1]] = x;
  const S = R.newMatch({ seed: 'wiki:' + id, seats: [{ name: 'You', pets: a }, { name: 'Rival', pets: b }], opts: { powers: true, ...sp.opts } });
  for (const P of S.players) { P.deck.push(...P.hand.splice(0)); P.scrap = []; P.wiped = []; }
  S.over = null; S.choice = null; S.pending = null; S.q = []; S.turn = 5; S.phase = 'play'; S.log = [];
  if (side) S.pets[ME].f = 1;
  for (const u of Object.keys(sp.side || {})) S.pets[u].f = 1;
  // you: this Pet and 2 others in play; the Rival: 3 in play. 1 of each painter's is wiped out.
  for (const u of Object.keys(S.pets)) lift(S, u);
  const where = { [ME]: 'palette', a1: 'O', a2: 'palette', a0: 'extra', a3: 'extra', a4: 'wiped', b0: 'palette', b1: 'G', b2: 'palette', b3: 'extra', b4: 'wiped', b5: 'extra', ...(sp.put || {}) };
  for (const u of [ME, ...Object.keys(where).filter((x) => x !== ME)]) put(S, u, where[u]);
  if (sp.under) { lift(S, ME); const st = S.players[0].palette.find((x) => x.includes(sp.under)); st.unshift(ME); S.pw.hidden[ME] = 1; }
  const inks = { ...(sp.bare ? {} : { b0: '-R', b2: 'P-' }), ...(sp.ink || {}) };
  for (const [u, two] of Object.entries(inks)) if (two) ink(S, u, two);
  S.cur = sp.turn === 'b' ? 1 : 0; S.used = {};
  return S;
}
function stock(S, sp) {
  const give = (seat, zone, l) => { for (const c of l || '') P_(S, seat)[zone].push(pull(S, seat, c)); };
  give('a', 'hand', sp.hand ?? 'PW'); give('b', 'hand', sp.foeHand ?? 'GOY'); give('a', 'scrap', sp.scrap ?? 'BO'); give('b', 'scrap', sp.foeScrap ?? 'RB');
  for (const [seat, l] of [['a', sp.top || 'Y'], ['b', sp.foeTop || 'O']]) { const D = P_(S, seat).deck, cs = [...l].map((c) => pull(S, seat, c)); D.push(...cs.reverse()); }
  if (sp.bottom) P_(S, 'a').deck.unshift(pull(S, 'a', sp.bottom));
  if (sp.empty) P_(S, sp.empty).deck = [];
}

// ---------------------------------------------------------------- what happened, in words
const spot = (c) => `the ${CN(c)} spot`;
function told(S, e, was, turned = {}) {
  const you = e.seat === 'a', who = you ? 'You' : 'Your Rival', does = (a, b) => who + ' ' + (you ? a : b), N = (u) => name(S, u), W = (u) => turned[u] || name(was, u), c = e.c ? CN(e.c) : '', a = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  const p = e.seat === 'a' ? 'your' : "your Rival's";
  switch (e.t) {
    case 'paint': return e.power ? `${W(e.uid)} is painted ${c}` : `${does('paint', 'paints')} ${W(e.uid)} ${c}`;
    case 'move': return `${does('move', 'moves')} ${N(e.uid)} to ${spot(e.to)}` + (e.covers && !(top(S.canvas[e.to]) === e.covers) ? `, over ${N(e.covers)}` : '');
    case 'throw': return `${W(e.uid)} throws ${c} at ${S.pets[e.to].owner === S.pets[e.uid].owner ? '' : S.pets[e.to].owner === 'a' ? 'your ' : "your Rival's "}${W(e.to)}`;
    case 'paper': return `${does('stop', 'stops')} it with a Newspaper`;
    case 'wipe': return `${N(e.uid)} is wiped out`;
    case 'shift': case 'hop': return `${N(e.uid)} goes to ${spot(e.to)}`;
    case 'back': return `${N(e.uid)} ${P_(was, was.pets[e.uid].owner).wiped.includes(e.uid) ? 'comes' : 'goes'} back to ${S.pets[e.uid].owner === 'a' ? 'your' : "your Rival's"} Palette`;
    case 'extra': return `${W(e.uid)} comes in from ${was.pets[e.uid].owner === 'a' ? 'your' : "your Rival's"} Extra Pets`;
    case 'heal': return `${N(e.uid)} is healed: an Extra Pet again`;
    case 'healall': return `${you ? 'Your' : "Your Rival's"} wiped-out Pets are healed: Extra Pets again`;
    case 'over': return e.seat === 'a' ? 'You win' : 'Your Rival wins';
    case 'power': return { power: e.name, uid: e.uid };
    case 'transform': return e.from === e.to ? `${e.from} turns to its other side` : `${e.from} turns into ${e.to}`;
    case 'zap': return `The ${c} is scrapped before it lands`;
    case 'saved': return `${N(e.uid)} can't be wiped out`;
    case 'show': return `${does('draw', 'draws')} and ${you ? 'show' : 'shows'} ${a(c)}`;
    case 'boom': return 'Every Pet leaves the Canvas';
    case 'swap': return `${N(e.uid)} and ${N(e.with)} swap colors`;
    case 'topow': return `${N(e.uid)} stays on top: ${N(e.under)} is the one covered`;
    case 'scrap': return `The ${c} on ${N(e.uid)} is scrapped`;
    case 'float': return `The ${c} on ${N(e.from)} moves to ${N(e.uid)}`;
    case 'charge': return `${N(e.uid)} takes ${n1(e.k, 'color')} from your Rival's Scrap Pile`;
    case 'mindblown': return `${N(e.uid)} takes ${n1(e.k, 'color')} from your Scrap Pile`;
    case 'freeze': return "Your Rival's Pets have no powers until your next turn";
    case 'footprints': return `${N(e.uid)} leaves footprints on ${spot(e.spot)}`;
    case 'pdraw': return e.k ? `${does('draw', 'draws')} ${n1(e.k, 'card')}` : null;
    case 'hide': return `${N(e.uid)} hides under ${N(e.under)}`;
    case 'reveal': return `${W(e.uid)} is revealed`;
    case 'blizzard': return "Your Rival's Pets can't move to the Canvas until your next turn";
    case 'beam': return "The next power your Rival's Pets try to use before your next turn won't work";
    case 'shrink': return `Its ${n1(e.k, 'color')} ${e.k === 1 ? 'goes' : 'go'} to your hand, and it can't be wiped out until your next turn`;
    case 'blast': return e.k ? `${n1(e.k, 'card')} from the top of ${p} deck ${e.k === 1 ? 'is' : 'are'} scrapped` : null;
    case 'flowered': return `${you ? 'Your' : "Your Rival's"} cards are safe`;
    case 'destruction': return null;
    case 'mischief': return `From now on ${N(e.hit)} can only throw at its own teammates`;
    case 'noheal': return "Nobody can be healed";
    case 'stuck': return `${N(e.uid)} stays on its spot`;
    case 'take': return `${does('take', 'takes')} the ${c} off ${N(e.uid)}`;
    case 'peek': return "You see your Rival's hand for the rest of the turn";
    case 'handscrap': return `${does('scrap', 'scraps')} ${a(c)} from ${you ? 'your' : 'their'} hand`;
    case 'handshow': return you && e.cs.length ? `You show ${e.cs.map((x) => a(CN(x))).join(', ').replace(/, ([^,]*)$/, ' and $1')}` : `${you ? 'You' : 'Your Rival'} ${you ? 'show' : 'shows'} the whole hand`;
    case 'coolscrap': return `${n1(e.k, 'cool color')} ${e.k === 1 ? 'is' : 'are'} scrapped from it`;
    case 'lavaflow': return `The ${c} is scrapped before it lands`;
    case 'chill': return 'No other Pet has powers until your next turn';
    case 'curse': return `${who} can't paint with ${c} for the rest of the game`;
    case 'fakeout': return `${N(e.uid)} would be wiped out, but fakes it`;
    case 'scorch': return `The colors on ${N(e.uid)} are scrapped`;
    case 'reshuffle': return `${n1(e.k, 'card')} from your Scrap Pile ${e.k === 1 ? 'goes' : 'go'} back into your deck`;
    case 'scam': return `${W(e.uid)} would be wiped out: opposite colors`;
    case 'scammed': return `${N(e.uid)} goes to your Rival's Extra Pets, and ${N(e.with)} plays for you in the same place`;
    case 'nonepass': return `The ${c} is scrapped before it lands`;
    case 'handgone': return `${you ? 'Your' : "Your Rival's"} whole hand (${n1(e.k, 'card')}) is scrapped`;
    case 'zaphand': return `${a(c).replace(/^a/, 'A')} is scrapped from your Rival's hand`;
    case 'daylight': return `${W(e.uid)} would be wiped out`;
    case 'hatch': return '1 card from your hand goes to the bottom of your deck';
    case 'bottom': return `The bottom card of your deck is ${a(c)}`;
    case 'lava': return `${spot(e.spot).replace(/^t/, 'T')} turns to lava`;
    case 'stone': return `The ${c} doesn't land on ${N(e.uid)}: it is scrapped`;
    case 'withdraw': return `Until your next turn it can't be splatted, painted, moved or wiped out`;
    case 'explore': return '1 card of your choice from your deck goes to your hand';
    default: return null;
  }
}
/** The powers whose If/Then or Constant work the log names by what they do. */
const LOGGED = { boil: 1, zap: 1, saved: 1, mighty: 1, voidclaws: 1, warheart: 1, watch: 1, lavapaint: 1, nonepass: 1, lightning: 1, daylight: 1, fakeout: 1, topow: 1, footprints: 1, mischief: 1, lavaflow: 1, stuck: 1, scam: 1, flowered: 1, noheal: 1, explore: 1, stone: 1 };
const LAST = new Set(['pass', 'turn', 'splat', 'gamestart']);

// ---------------------------------------------------------------- playing it
const uidOf = (u) => (u === 'me' ? ME : u);
const slotOf = (S, u, k) => (typeof k === 'number' ? k : Math.max(0, R.colorsOf(S, u).indexOf(k)));
function toAct(S, seat, [t, ...x]) {
  if (t === 'paint') { const u = uidOf(x[0]); return { t, pet: u, slot: slotOf(S, u, x[1]), card: P_(S, seat).hand.find((c) => S.cards[c].c === x[2]) }; }
  if (t === 'throw') { const f = uidOf(x[0]), u = uidOf(x[2]); return { t, from: f, slot: x[1], to: u, toSlot: slotOf(S, u, x[3]) }; }
  if (t === 'move') return { t, pet: uidOf(x[0]) };
  if (t === 'heal') return { t, pet: uidOf(x[0]), card: P_(S, seat).hand.find((c) => S.cards[c].c === 'W') };
  if (t === 'extra') return { t, pet: uidOf(x[0]), spot: P_(S, seat).palette.findIndex((st) => !st.length) };
  return { t };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/**
 * A scene -> { frames: [{ S, words, power }], fired, sp }. words: what happened since the frame before it (its first
 * sentence is what a player did). A step ['cant', action] is one the engine must refuse.
 */
export function play(id, side, sp, key) {
  const S = table(id, side, sp);
  let steps = (sp.do || []).slice();
  const pw = key && (R.petData(S, ME).powers || []).find((p) => p.key === key);
  if (sp.blend) ink(S, ME, toBlend(S, ME, sp.blend));
  if (sp.become) {   // (the last swatch this banner needs is painted on)
    const two = toBlend(S, ME, sp.become), need = [0, 1].filter((k) => two[k]), printed = R.petData(S, ME).c;
    const safe = need.length < 2 ? need : need.filter((k) => { const cs = printed.slice(); cs[1 - k] = two[1 - k]; return !R.mix(cs[0], cs[1], S.opts).wipe && R.blendKey(...cs) !== sp.become; });
    const last = safe.length ? safe[safe.length - 1] : need[0];
    for (const k of need) if (k !== last) S.pets[ME].slots[k].push(pull(S, 'a', two[k]));
    if (last === undefined) { put(S, ME, 'extra'); steps = [['extra', 'me'], ...steps]; }
    else { P_(S, 'a').hand.push(pull(S, 'a', two[last])); steps = [['paint', 'me', last, two[last]], ...steps]; }
  }
  stock(S, sp); mark(S);
  if (S.pets[ME]) S.pw.at = { [ME]: R.whereIs(S, ME).zone + ':' + R.whereIs(S, ME).spot };
  const picks = (sp.pick || []).slice(), frames = [{ S: R.clone(S), words: [], power: null }];
  let fired = false;
  for (const st of steps) {
    const was = R.clone(S), from = S.log.length, seat = R.curPlayer(S).seat;
    if (st[0] === 'cant') {
      const why = R.act(S, seat, toAct(S, seat, st[1]));
      if (!why) throw new Error(`${id} ${key}: the rules allow ${JSON.stringify(st[1])}`);
      frames.push({ S: R.clone(S), words: ['Not allowed: ' + why], power: pw && pw.name, no: st[1] }); fired = true; continue;
    }
    const act = toAct(S, seat, st), no = R.act(S, seat, act);
    if (no) throw new Error(`${id} ${key}: ${JSON.stringify(st)} refused: ${no}`);
    for (let g = 0; g < 60 && !S.over && (S.choice || S.pending); g++) {
      if (S.pending) { const Q = S.pending.ask[0], news = sp.paper && P_(S, Q).hand.find((c) => S.cards[c].c === 'N'); R.act(S, Q, news ? { t: 'paper', card: news } : { t: 'let' }); continue; }
      const o = S.choice.opts, want = picks[0]; let i = want ? o.findIndex((x) => want.test(x.label)) : -1;
      if (i >= 0) picks.shift(); else i = o.findIndex((x) => x.v !== null);
      if (sp.trace) console.log('   ?', S.choice.prompt, '|', o.map((x) => x.label).join(' / '), '=>', o[i].label);
      R.act(S, S.choice.seat, { t: 'choose', i });
    }
    const words = [], evs = S.log.slice(from), turned = {}; let power = null, now = false;
    if (st[0] === 'pass') words.push(seat === 'a' ? 'You end your turn' : 'Your Rival ends their turn');
    for (const e of evs) {
      const next = evs[evs.indexOf(e) + 1];
      if (LAST.has(e.t) || (next && next.t === 'show' && next.seat === e.seat && /draw/.test(e.t))) continue;
      if (e.t === 'draw') { const k = evs.filter((x) => x.t === 'draw').length; if (e === evs.find((x) => x.t === 'draw')) words.push(`${e.seat === 'a' ? 'You draw' : 'Your Rival draws'} ${n1(k, 'card')}`); continue; }
      const w = told(S, e, was, turned);
      if (e.t === 'transform') turned[e.uid] = e.to;
      if (w && w.power) { if (w.uid === ME && !power) { fired = now = true; power = w.power; }
        else if (w.uid === ME) words.push(`${name(S, ME)} uses ${w.power}`);
        else words.push(`${name(was, w.uid)} uses ${w.power}`);
        continue;
      }
      if (LOGGED[e.t]) fired = now = true;
      if (w && e.t === 'move' && st[0] === 'move') words.unshift(w);
      else if (w && words[words.length - 1] !== w) words.push(w);
    }
    frames.push({ S: R.clone(S), words, power: power || (pw && (now || (sp.shown && st === steps[steps.length - 1])) ? pw.name : null) });
    if (S.over) break;
  }
  return { frames, fired: fired || !!sp.shown, over: S.over };
}
export const caption = (f) => f.words.map((w) => cap(w) + (/[.!?]$/.test(w) ? '' : '.')).join(' ');

// ---------------------------------------------------------------- the scenes
// (become: painted the last swatch its banner needs. put / ink / side / foes: who stands where, painted what, on which side.
// hand, scrap, top (of the deck): yours; foe...: your Rival's. pick: the answers its painter gives, in order.)
const TWO = (u, c) => ({ ink: { [u]: c + c }, put: { [u]: c } });
/** A Rival's Pet on the Canvas, painted twice in this color: it can throw it at any Pet. */
const hit = (c, k = 'me', slot = 0, more = {}) => { const { ink, put } = TWO('b1', c); return { turn: 'b', ...more, ink: { ...ink, ...(more.ink || {}) }, put: { ...put, ...(more.put || {}) }, do: [['throw', 'b1', 0, k, slot]] }; };
const OFF = { a1: 'palette', b1: 'palette' };   // (nobody else on the Canvas)
export const SCENE = {
  // ---- quick: the ones that choose
  healingSting: { pick: [/You/] }, flyingFriend: { pick: [/You/] }, crystalChaos: { pick: [/You/, /Sword/] },
  playtime: { pick: [/red off Firebright/, /Sword.*right/] }, gentleGlide: { pick: [/red off Firebright/, /Sword.*right/] },
  cloudWalk: { pick: [/purple.*Frogonot.*left/] }, colorfulLight: { pick: [/Mia/, /left/] },
  lightningStrike: { pick: [/off Firebright/] }, throwHands: { pick: [/White Out/], ink: { b1: '-B' } }, chocolateKick: { pick: [/White Out/], ink: { b1: 'YB' } },
  superBoosters: { put: { a1: 'palette' }, ink: { a2: '-G' }, pick: [/Snaboom/] }, blueberryFlavor: { bottom: 'B' },
  superLightningStrike: { pick: [/Rival/, /Firebright/, /Sword/] }, makeHearts: { pick: [/orange/, /White Out.*right/] },
  chocolateChipBlaster: { pick: [/White Out.*right/] }, steal: { ink: { b2: 'O-', a2: 'Y-' } },
  switchmo: { pick: [/Firebright/, /White Out/] }, healing: { put: { a3: 'wiped' } }, painto: { pick: [/purple on White Out.*left/], hand: 'PW' }, paintSplash: { pick: [/purple on White Out.*left/] },
  fireballs: { pick: [/orange/, /Firebright.*right/, /blue/, /Sword.*left/] }, heatUp: { pick: [/orange/, /Firebright.*right/, /blue/, /Sword.*left/] },
  poisonBite: { pick: [/off Firebright/] }, poisonClaw: { pick: [/off Firebright/, /off Sword/, /White Out/], ink: { b1: '-B' } },
  lightningBlast: { pick: [/White Out.*left/] }, lightning: { pick: [/White Out/], put: { b0: 'Y' }, ink: { b0: 'Y-' } }, camouflage: { pick: [/White Out/] },
  spikeWave: { pick: [/off Firebright/, /purple off/, /off White Out/], ink: { b1: '-B' } }, lavaExplosion: { pick: [/orange/, /White Out.*left/, /red/, /Firebright.*left/] },
  fourSeasons: { hand: 'P' }, mindBlown: { scrap: 'RO' }, maxBlizzard: { hand: 'P' }, creepyTeaFireworks: { foeTop: 'G' },
  // ---- constant, and if / then
  healthCare: { blend: 1, turn: 'b', ink: { b0: 'G-' }, do: [['throw', 'b0', 0, 'a1', 1]] }, joyToTheWorld: { turn: 'b', ink: { b0: 'G-' }, do: [['throw', 'b0', 0, 'a1', 1]] },
  thud: { hand: 'W', put: { a1: 'palette', b1: 'O' }, ink: { b1: 'OO' }, do: [['paint', 'me', 0, 'W'], ['pass'], ['throw', 'b1', 0, 'me', 0]] },
  lightningGlow: { become: 'YY', shown: 1 }, endlessWatch: { put: { [ME]: 'extra' }, do: [['extra', 'me']], shown: 1 },
  flowerShield: { foes: { b0: 'p51' }, turn: 'b', ink: { b0: null }, foeHand: 'RGO', do: [['paint', 'b0', 0, 'R']] },
  boilingWater: { foes: { b0: 'p10' }, turn: 'b', put: { [ME]: 'G', b1: 'palette', a1: 'palette' }, ink: { [ME]: '-G', b0: null }, do: [['move', 'b0']] },
  eggShell: { blend: 1, foes: { b0: 'p25' }, turn: 'b', ink: { b0: 'K-' }, foeHand: 'KGO', do: [['paint', 'b0', 1, 'K']] },
  littleFootprints: { put: { b1: 'palette' }, ink: { [ME]: '-G' }, do: [['move', 'me'], ['pass'], ['cant', ['move', 'b1']]] },
  secretDance: { put: OFF, ink: { [ME]: '-B' }, do: [['move', 'me']], hand: 'PG', top: 'YROGB' },
  shadowSneak: { put: { a1: 'palette' }, ink: { [ME]: 'P-' }, do: [['move', 'a1'], ['move', 'me']], shown: 1 }, petalFly: { put: { a1: 'palette' }, ink: { [ME]: 'P-' }, do: [['move', 'a1'], ['move', 'me']], shown: 1 },
  darkStarPattern: { foes: { a1: 'p13' }, put: { a1: 'palette' }, ink: { a1: 'K-' }, hand: 'KP', do: [['paint', 'a1', 1, 'K']] },
  electricForceField: { blend: 1, ...hit('R') }, solidGoldArmor: hit('P'),
  lightningShield: { ...hit('B', 'me', 1, { ink: { [ME]: 'O-' } }), pick: [/Firebright.*left/, /Sword.*right/] },
  soakUpTheSun: { do: [['pass']], shown: 1 }, hideAway: { ink: { [ME]: 'P-' }, do: [['cant', ['move', 'me']]] }, foundYou: hit('G'),
  carCrash: { do: [['move', 'me']], pick: [/White Out/] }, lightningLighty: hit('G', 'a2', 1), explore: { put: { [ME]: 'G', b1: 'palette' }, ink: { [ME]: '-G' }, hand: 'BW', do: [['paint', 'me', 1, 'B']] },
  shrinkTheLava: { put: { a1: 'palette' }, become: 'OP', pick: [/range/, /ellow/, /ed/], do: [['cant', ['move', 'a1']]] },
  fastMode: { blend: 1, do: [['pass']], shown: 1 }, rainbowWorld: { turn: 'b', hand: 'ROYGB', top: 'P', do: [['pass']], shown: 1 },
  moonlight: { under: 'a2', ink: { a2: '-G' }, do: [['move', 'a2']], shown: 1 }, stoneGuardian: { ...hit('R', 'a2'), do: [['cant', ['throw', 'b1', 0, 'a2', 0]]] }, daylight: hit('B'),
  forceField: { ...hit('G', 'a2'), do: [['cant', ['throw', 'b1', 0, 'a2', 0]]] }, deathStare: { do: [['pass']], pick: [/White Out/] },
  topow: { turn: 'b', put: { [ME]: 'R', b1: 'palette' }, ink: { [ME]: '-R', b1: 'RR' }, do: [['move', 'b1']] },
  voidClaws: hit('G'), warForgedHeart: { foes: { a1: 'p10' }, put: { a1: 'P' }, ink: { a1: 'PP' }, do: [['throw', 'a1', 0, 'b1', 1]] },
  lavaPaint: { turn: 'b', ink: { b0: null }, foeHand: 'RGO', do: [['paint', 'b0', 0, 'R']] }, badVibes: { foes: { b0: 'p1' }, turn: 'b', ink: { b0: null }, foeHand: 'WGO', do: [['paint', 'b0', 0, 'W']] },
  midnightMischief: { ink: { [ME]: '-P' }, do: [['throw', 'me', 1, 'b1', 0]] }, lavaFlow: { turn: 'b', put: { [ME]: 'R', ...OFF }, ink: { [ME]: '-R' }, do: [['throw', 'b0', 1, 'me', 0]] },
  stickyCaramel: { blend: 1, turn: 'b', do: [['throw', 'b0', 1, 'a1', 1]] }, noneShallPass: { blend: 1, ...hit('G', 'a2') },
  fakeOut: hit('G', 'me', 1, { ink: { [ME]: 'R-' } }), smallButMighty: { foes: { b0: 'p13' }, side: { b0: 1 }, turn: 'b', put: { [ME]: 'Y' }, ink: { [ME]: 'Y-', b0: null }, do: [['move', 'b0']], pick: [/Mimifly/] },
  planetWatcher: { blend: 1, put: { a1: 'palette' }, do: [['move', 'a1']] }, bloxFruitsRolex: { put: { [ME]: 'extra' }, do: [['extra', 'me']] },
  dimensionClash: { ink: { a2: '-G' }, do: [['cant', ['throw', 'a2', 1, 'b1', 0]]] },
};
/** The scene a power is shown with. */
export function sceneOf(p) { const s = SCENE[p.key] || {}; return { ...(p.type === 'quick' && !s.become ? { become: p.banner } : {}), ...s, ...(s.blend ? { blend: p.banner } : {}) }; }
export const playPower = (id, side, p, more) => play(id, side, { ...sceneOf(p), ...more }, p.key);

// ---------------------------------------------------------------- the rules, played: { id, side, ...the scene }
const ALONE = { b1: 'palette', a1: 'palette' };
export const RULE = {
  goal: { id: 'p53', put: { a1: 'O', a2: 'B', b1: 'palette' }, ink: { me: '-G', a1: 'OO', a2: 'BB' }, do: [['move', 'me']] },
  turn: { id: 'p53', put: { a1: 'palette', b1: 'O' }, ink: { b1: 'OO', a2: 'Y-' }, turn: 'b', top: 'G', do: [['pass'], ['paint', 'me', 'B', 'G'], ['throw', 'a2', 0, 'b1', 0], ['move', 'me'], ['pass']] },
  paint: { id: 'p53', hand: 'BW', do: [['paint', 'me', 'G', 'B']] },
  throw: { id: 'p53', ink: { me: '-Y', b0: null }, do: [['throw', 'me', 1, 'b1', 0]] },
  move: { id: 'p53', ink: { me: '-G' }, put: ALONE, do: [['move', 'me']] },
  cover: { id: 'p53', ink: { me: '-G' }, put: { a1: 'palette' }, do: [['move', 'me']] },
  leave: { id: 'p53', ink: { me: '-G', b1: 'OO' }, put: { me: 'G', b1: 'O', a1: 'palette' }, turn: 'b', do: [['throw', 'b1', 0, 'me', 0]] },
  wipe: { id: 'p53', ink: { b1: 'RR' }, put: { b1: 'R' }, turn: 'b', do: [['throw', 'b1', 0, 'me', 1]] },
  paper: { id: 'p53', ink: { b1: 'RR' }, put: { b1: 'R' }, turn: 'b', hand: 'NW', paper: 1, do: [['throw', 'b1', 0, 'me', 1]] },
  extra: { id: 'p53', put: { me: 'extra' }, do: [['extra', 'me']] },
  whiteClear: { id: 'p53', opts: { whiteClear: true }, hand: 'WP', put: ALONE, do: [['paint', 'me', 'G', 'W'], ['move', 'me']] },
  whiteHeal: { id: 'p53', opts: { whiteHeal: true }, hand: 'WP', do: [['heal', 'a4']] },
  deckOut: { id: 'p53', opts: { deckOut: true }, turn: 'b', empty: 'a', do: [['pass']] },
  tempWipe: { id: 'p53', opts: { tempWipe: true }, turn: 'b', do: [['pass']] },
};
export const playRule = (k) => { const { id, side, ...sp } = RULE[k], own = (o) => o && Object.fromEntries(Object.entries(o).map(([u, v]) => [u === 'me' ? ME : u, v])); return play(id, side || 0, { ...sp, put: own(sp.put), ink: own(sp.ink) }, null); };
