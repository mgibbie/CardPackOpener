// scoundrel_bot.js — Scoundrel's rooms, played by its own engine for the wiki (./scoundrel.js). Pure: no page needed.
//   at(o)       a state of the game with these cards in it
//   orders(s)   every way to play the room in front of you
//   play(seed, dungeon)   a whole dungeon, played by a player who counts cards but sees only the room they are in
//   CLEARED     how many of 500 dungeons that player cleared at each depth (counted once; designwiki_scoundrel_test counts again)
import * as E from '../../scoundrel/js/engine.js';

export const DUNGEONS = E.START_HP;
export const hpOf = (dungeon) => E.START_HP + 1 - dungeon;
const L = { H: 'Hearts', D: 'Diamonds', C: 'Clubs', S: 'Spades' };
export const DECK = E.buildDeck();
/** 'S9', 'HT', 'CA': suit then rank, as the card sheets name them. */
export const codeOf = (c) => c.suit[0] + (c.rank === '10' ? 'T' : c.rank);
const BY = new Map(DECK.map((c) => [codeOf(c), c]));
export const cards = (list) => (list || '').split(' ').filter(Boolean).map((k) => { const c = BY.get(k); if (!c) throw new Error('no such card: ' + k + ' of ' + L[k[0]]); return c; });

export const clone = (s) => ({ ...s, room: s.room.slice(), deck: s.deck.slice(), discard: s.discard.slice(), weaponKills: s.weaponKills.slice(), history: s.history.slice(), totals: { ...s.totals } });
/** o: { dungeon, hp, room, weapon, kills (what it has slain, in order), deck, ran (you ran from the last room), score } */
export function at(o) {
  const s = E.newRun('wiki');
  s.dungeon = o.dungeon || 1; s.maxHp = hpOf(s.dungeon); s.hp = o.hp == null ? s.maxHp : o.hp; s.cleared = s.dungeon - 1;
  s.room = cards(o.room);
  s.weapon = cards(o.weapon)[0] || null; s.weaponKills = cards(o.kills); s.weaponLimit = s.weaponKills.length ? s.weaponKills.at(-1).value : null;
  const out = new Set([...s.room, s.weapon, ...s.weaponKills].filter(Boolean).map(codeOf));
  s.deck = o.deck != null ? cards(o.deck) : DECK.filter((c) => !out.has(codeOf(c)));
  s.ranLastRoom = !!o.ran;
  return s;
}
/** One action (or several) on a copy. */
export function after(s, acts) { const t = clone(s); for (const a of acts) if (!E.apply(t, a)) throw new Error(`refused ${a} of ${acts}: ${E.refusal(t, a)}`); return t; }
/** What a pick does: { kind: 'heal' | 'equip' | 'weapon' | 'unarmed', d: HP won or lost, s: the state after }. how: 'w' or 'b' for a fight. */
export function pick(s, i, how) {
  const card = s.room[i], t = clone(s);
  if (!E.apply(t, String(i))) return null;
  if (t.state === E.STATE.FIGHT_CHOICE && !E.apply(t, how || 'w')) return null;
  const armed = E.isMonster(card) && E.canUseWeapon(s, card.value) && how !== 'b';
  const d = t.hp > 0 ? t.hp - s.hp : -parseInt(t.lastAction.text.slice(1), 10);   // (a killing blow: all of it, as the game says it)
  return { card, kind: E.isPotion(card) ? 'heal' : E.isWeapon(card) ? 'equip' : armed ? 'weapon' : 'unarmed', d, s: t };
}
/** Every way to play the room: [{ steps: [pick], left: [cards not played], ran, s }]. You can run part-way through a room too. */
export function orders(s) {
  const out = [], rooms = s.roomsCleared;
  const go = (t, steps, left) => { if (E.canRun(t)) out.push({ steps, left, ran: true, s: after(t, 'r') }); t.room.forEach((card, i) => {
    for (const how of E.isMonster(card) && E.canUseWeapon(t, card.value) ? ['w', 'b'] : [null]) {
      const p = pick(t, i, how); if (!p) continue;
      const all = [...steps, p], rest = left.filter((c) => c !== card);
      if (p.s.state !== E.STATE.CHOOSING || p.s.roomsCleared > rooms) out.push({ steps: all, left: rest, s: p.s }); else go(p.s, all, rest);
    }
  }); };
  go(s, [], s.room.slice());
  return out;
}

// ---------- the player. What a room leaves them with: health, what the weapon can still save them, and the card that stays.
export const TASTE = { weapon: 7.32, far: 0.23, low: 0.34, foe: 0.99, potion: 0.73, blade: 1.6, run: 23.29 };
function worth(s, left, seen, T) {
  if (s.state === E.STATE.OVER && s.hp <= 0) return -1000 + s.hp;
  if (s.state !== E.STATE.CHOOSING) return 1000 + s.hp;
  const foes = seen.filter(E.isMonster), p = s.weapon ? s.weapon.value : 0, lim = s.weaponLimit == null ? 99 : s.weaponLimit;
  let v = s.hp;
  if (p && foes.length) { const saves = foes.reduce((a, c) => a + (c.value <= lim ? Math.min(p, c.value) : 0), 0); v += T.weapon * saves / (foes.length * 7) + T.far * saves / 10; }
  v -= T.low * Math.max(0, 12 - s.hp);
  for (const c of left) v += E.isMonster(c) ? -T.foe * Math.max(0, c.value - (c.value <= lim ? p : 0)) : E.isPotion(c) ? T.potion * Math.min(c.value, s.maxHp) : T.blade * Math.max(0, c.value - (lim < 8 ? 0 : p));
  return v;
}
/** The best way on from here: one of orders(). */
export function choose(s, T = TASTE) {
  let best = null, top = -Infinity;
  for (const o of orders(s)) { const v = worth(o.s, o.ran ? [] : o.left, [...s.deck, ...o.left], T) - (o.ran ? T.run : 0); if (v > top) { top = v; best = o; } }
  return best;
}
/** A dungeon as `seed` deals it, before the first card is played. */
export function dealt(seed, dungeon) {
  const s = E.newRun(seed);
  s.dungeon = dungeon; s.maxHp = s.hp = hpOf(dungeon); s.cleared = dungeon - 1;
  s.deck = E.shuffle(E.buildDeck(), E.makeRng(seed + ':' + dungeon)); s.room = s.deck.splice(0, 4);
  return s;
}
/** The dungeon, room by room: { rooms: [{ room, from, steps, left, ran, to }], won, s }. */
export function play(seed, dungeon, T = TASTE) {
  let s = dealt(seed, dungeon); const rooms = [];
  while (s.state === E.STATE.CHOOSING) { const o = choose(s, T); rooms.push({ room: s.room, from: s, steps: o.steps, left: o.left, ran: !!o.ran, to: o.s }); s = o.s; }
  return { rooms, won: s.hp > 0, s };
}
export const TRIES = 500;
export const count = (dungeon, T = TASTE, tries = TRIES) => { let n = 0; for (let i = 0; i < tries; i++) if (play('try' + i, dungeon, T).won) n++; return n; };
export const CLEARED = [93, 89, 80, 70, 56, 38, 20, 16, 12, 6, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0];
