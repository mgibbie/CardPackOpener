// rainbowpets_powers_test.mjs — RAINBOW PETS, the full game's PET POWERS (rainbowpets/js/rules.js, opts.powers). Each kind
// of power is played with the engine's own actions: a Quick power going off when its Pet BECOMES the banner's color (and
// only then), a Constant one lasting while it is, If/Then ones on their cause, a power's question answered by its owner
// (and hidden from everyone else), transforms, and the computer players answering. The banners and types are this game's
// assumptions (tools/rainbowpets_gen_pets.mjs): the sheet does not give them.
// Pure: node only.   node overworld/tests/rainbowpets_powers_test.mjs
import * as R from '../../rainbowpets/js/rules.js';
import { runCpus } from '../../rainbowpets/js/ai.js';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null && extra !== '' ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
const id = (name) => R.PETS.find((p) => p.name === name).id;
const match = (a, b, powers = true, seed = 'pw', rev) => R.newMatch({ seed, ...(rev ? { rev } : {}), seats: [{ name: 'Ann', pets: a.map(id) }, { name: 'Bo', pets: b.map(id) }], opts: powers ? { powers: true } : {} });
/** Make seat `s` the one to act, with these cards in hand (colors), nothing used, and no Newspapers in any hand. */
function turnOf(S, s, hand = []) {
	S.cur = S.players.findIndex((p) => p.seat === s); S.used = {}; S.pending = null; S.phase = 'play';
	for (const Q of S.players) { for (const c of Q.hand.slice()) if (Q === R.playerOf(S, s) || S.cards[c].c === 'N') { Q.hand.splice(Q.hand.indexOf(c), 1); Q.deck.unshift(c); } }
	const P = R.playerOf(S, s);
	for (const col of hand) { const k = P.deck.findIndex((x) => S.cards[x].c === col); if (k < 0) throw new Error('no ' + col + ' in deck'); P.hand.push(P.deck.splice(k, 1)[0]); }
	return P;
}
const card = (S, s, col) => R.playerOf(S, s).hand.find((c) => S.cards[c].c === col);
const act = (S, s, a) => R.act(S, s, a);
const paint = (S, s, uid, slot, col) => act(S, s, { t: 'paint', pet: uid, slot, card: card(S, s, col) });
function lift(S, uid) { for (const P of S.players) { for (const st of P.palette) { const k = st.indexOf(uid); if (k >= 0) st.splice(k, 1); } for (const L of [P.extra, P.wiped]) { const k = L.indexOf(uid); if (k >= 0) L.splice(k, 1); } } for (const c of R.WHEEL) { const k = S.canvas[c].indexOf(uid); if (k >= 0) S.canvas[c].splice(k, 1); } }
const place = (S, uid, spot) => { lift(S, uid); S.canvas[spot].push(uid); };
const wipeOut = (S, uid) => { lift(S, uid); R.playerOf(S, S.pets[uid].owner).wiped.push(uid); };
const fired = (S, name) => S.log.filter((e) => e.t === 'power' && e.name === name).length;
const pw = (S, uid, key) => R.view(S, null).pets[uid].powers.find((p) => p.key === key);

// ---------- the data, and the option
{
	const withP = R.PETS.filter((p) => p.powers);
	A(withP.length === 47 && withP.every((p) => p.powers.length === (p.name === 'The Scammer' ? 1 : 2) && p.powers.every((x) => ['quick', 'constant', 'ifthen'].includes(x.type) && (x.banner === null || (R.BLEND[x.banner] && R.blendKey(x.banner[0], x.banner[1]) === x.banner)) && x.key && x.text)), "47 Pets have 2 powers each (The Scammer's card prints 1): a type (Quick, Constant, If/Then) and a banner (a blend, its 2 swatches; or none)");
	A(['Sunset', 'Narbubble', 'Flame', 'Sushpan'].every((n) => R.PETS.find((p) => p.name === n).alt) && R.PETS.find((p) => p.name === 'Sunset').alt.name === 'Luna', 'the 2-sided Pets: Sunset/Luna, Narbubble/Bubbleshield, Flame/Lava, Sushpan/Sushfang');
	A(R.OPTION_KEYS.includes('powers') && /banner/.test(R.OPTIONS.powers.say), 'Pet Powers is an option (the full game)');
	const quickBanners = withP.flatMap((p) => p.powers.filter((x) => x.type === 'quick' && x.banner && x.assumed && x.assumed.includes('banner')).map((x) => [p, x]));
	A(quickBanners.every(([p, x]) => R.blendKey(p.c[0], p.c[1]) !== x.banner), 'no ASSUMED Quick banner is its Pet\'s printed color (none goes off at the start; a banner the sheet gives is the sheet\'s)');
}
// ---------- the basic game is untouched
{
	const S = match(['Beeza', 'Furball', 'Mia', 'Poppy'], ['Chicky', 'Perica', 'Fuki'], false);
	wipeOut(S, 'a1'); turnOf(S, 'a', ['R']);
	A(paint(S, 'a', 'a0', 1, 'R') === null && R.trueColor(S, 'a0').c === 'R' && R.playerOf(S, 'a').wiped.includes('a1') && !S.log.some((e) => e.t === 'power') && !R.view(S, 'a').pets.a0.powers, 'without the option: Beeza turns red and nothing heals; no powers shown');
}
// ---------- a Quick power: once, when the Pet BECOMES the color
// (rules 17: from rules 18 the Rival's Chicky and Fuki, printed in their powers' colors, go off at the start; see below)
{
	const S = match(['Beeza', 'Furball', 'Mia', 'Poppy'], ['Chicky', 'Perica', 'Fuki'], true, 'pw', 17);
	A(!S.log.some((e) => e.t === 'power') && !S.q.length, 'nothing goes off at the start');
	// (Beeza is printed red + blue; her card: Healing Sting, Quick, SKY = white + blue. The maker, 2026-12-08: a banner is a
	// blend, both swatches exactly.)
	wipeOut(S, 'a1'); turnOf(S, 'a', ['W']);
	A(pw(S, 'a0', 'healingSting').banner === 'BW' && !pw(S, 'a0', 'healingSting').assumed, 'Healing Sting is Sky on the card: white + blue, nothing assumed');
	A(paint(S, 'a', 'a0', 0, 'W') === null && fired(S, 'Healing Sting') === 1 && R.playerOf(S, 'a').extra.includes('a1') && !R.playerOf(S, 'a').wiped.length, 'Beeza becomes Sky (white over her red): Healing Sting heals her 1 wiped-out Pet (no question: only 1)');
	wipeOut(S, 'a1'); wipeOut(S, 'a2'); turnOf(S, 'a', ['B']);
	A(paint(S, 'a', 'a0', 1, 'B') === null && fired(S, 'Healing Sting') === 1, 'still Sky: it does not go off again');
	turnOf(S, 'a', ['R']); paint(S, 'a', 'a0', 0, 'R');
	A(R.trueColor(S, 'a0').c === 'P' && fired(S, 'Healing Sting') === 1, 'Purple now (red + blue)');
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B');
	A(R.trueColor(S, 'a0').c === 'B' && fired(S, 'Healing Sting') === 1 && !pw(S, 'a0', 'healingSting').on, '2 blues is Blue, not Sky: a banner needs BOTH of its swatches (off)');
	turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 1, 'W');
	A(fired(S, 'Healing Sting') === 2 && S.choice && S.choice.seat === 'a' && R.toAct(S) === 'a' && S.choice.opts.length === 3 && S.choice.opts[2].v === null, 'Sky again (blue + white, the other way round): it goes off again, and with 2 wiped-out Pets it asks which (or none)', S.choice);
	const va = R.view(S, 'a'), vb = R.view(S, 'b');
	A(va.choice.opts.length === 3 && va.choice.opts.every((l) => typeof l === 'string') && vb.choice.opts === null && vb.choice.n === 3 && /Heal which/.test(vb.choice.prompt), 'its owner sees the answers; a Rival sees only the question');
	A(J(R.legal(S, 'a')) === J([{ t: 'choose', i: 0 }, { t: 'choose', i: 1 }, { t: 'choose', i: 2 }]) && R.act(S, 'a', { t: 'pass' }) === 'answer the power first' && R.act(S, 'b', { t: 'choose', i: 0 }) === 'waiting on another player', 'until it is answered nothing else can be done');
	A(J(R.legal(R.fromView(va), 'a')) === J(R.legal(S, 'a')), 'an online page reads the same answers from its view');
	const which = S.choice.opts[1].v;
	A(act(S, 'a', { t: 'choose', i: 1 }) === null && R.playerOf(S, 'a').extra.includes(which) && R.playerOf(S, 'a').wiped.length === 1 && !S.choice, 'answered: that Pet is healed');
}
// ---------- a Constant power: Health Care (Beeza Buttermilk: yellow + white, her card) stops every wipe-out while it lasts
{
	const S = match(['Beeza', 'Furball', 'Mia'], ['Chicky', 'Perica', 'Fuki'], true, 'pw', 17);   // (rules 17: the Rival's Chicky would go off at the start)
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 0, 'Y');
	A(!pw(S, 'a0', 'healthCare').on, 'Beeza yellow + blue (Green): Health Care is off');
	turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 1, 'W');
	A(R.trueColor(S, 'a0').name === 'Buttermilk' && pw(S, 'a0', 'healthCare').on && pw(S, 'a0', 'healthCare').type === 'constant', 'Beeza Buttermilk (yellow + white): Health Care is on');
	turnOf(S, 'a', ['R']); paint(S, 'a', 'a1', 0, 'R');   // (Furball green + blue: red over the blue... green + red is opposites)
	turnOf(S, 'a', ['R']); paint(S, 'a', 'a1', 1, 'R');
	A(R.colorsOf(S, 'a1').join() === 'R,R' || R.inPlay(S, 'a1'), 'set up');
	const S2 = match(['Beeza', 'Furball', 'Mia'], ['Chicky', 'Perica', 'Fuki'], true, 'pw', 17);   // (rules 17)
	turnOf(S2, 'a', ['Y']); paint(S2, 'a', 'a0', 0, 'Y'); turnOf(S2, 'a', ['W']); paint(S2, 'a', 'a0', 1, 'W');
	turnOf(S2, 'a', ['R']); paint(S2, 'a', 'a1', 1, 'R');   // Furball: green + red = opposites
	A(R.trueColor(S2, 'a1').wipe && R.inPlay(S2, 'a1') && S2.log.some((e) => e.t === 'saved' && e.uid === 'a1'), 'Furball painted to opposites is NOT wiped out');
	const S3 = match(['Beeza', 'Furball', 'Mia'], ['Chicky', 'Perica', 'Fuki'], true, 'pw', 17);   // (rules 17)
	turnOf(S3, 'a', ['R']); paint(S3, 'a', 'a1', 1, 'R');
	A(R.playerOf(S3, 'a').wiped.includes('a1'), '(and without Health Care on, it is)');
}
// ---------- If/Then: Electric Force Field (Narbubble Buttermilk, her card; as printed she is yellow + blue: off)
{
	const S = match(['Narbubble', 'Furball', 'Mia'], ['Furball', 'Poppy', 'Cosmo']);
	A(!pw(S, 'a0', 'electricForceField').on && R.trueColor(S, 'a0').c === 'G', 'Narbubble as printed (yellow + blue: Green) is not Buttermilk: Electric Force Field is off');
	turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 1, 'W');
	A(pw(S, 'a0', 'electricForceField').on && fired(S, 'Electric Force Field') === 0, 'white over her blue: Buttermilk, it is on (an If/Then power is not set off, it waits for its cause)');
	place(S, 'a0', 'Y');
	turnOf(S, 'b', ['B']); paint(S, 'b', 'b0', 0, 'B');
	A(act(S, 'b', { t: 'throw', from: 'b0', slot: 0, to: 'a0', toSlot: 0 }) === null && R.colorsOf(S, 'a0').join() === 'Y,W' && S.log.some((e) => e.t === 'zap') && R.playerOf(S, 'b').scrap.length === 1, 'a color thrown at Narbubble is scrapped: Narbubble stays Buttermilk');
}
// ---------- Darkness, Earth Protector, Upstander, Sunny Day: what a Rival may throw at
{
	const S = match(['Mushroom', 'Furball', 'Mia'], ['Furball', 'Poppy', 'Cosmo']);
	place(S, 'b0', 'G'); turnOf(S, 'b', ['G']); paint(S, 'b', 'b0', 1, 'G');
	S.used = {};
	A(/Darkness/.test(act(S, 'b', { t: 'throw', from: 'b0', slot: 1, to: 'a0', toSlot: 0 }) || ''), 'Darkness: an unpainted Mushroom can\'t be targeted by Rival Pets');
	turnOf(S, 'a', ['R']); paint(S, 'a', 'a0', 1, 'R');
	turnOf(S, 'b', []);
	A(act(S, 'b', { t: 'throw', from: 'b0', slot: 1, to: 'a0', toSlot: 0 }) === null, 'painted, it can');
}
{
	const S = match(['Mega Dino', 'Furball', 'Mia'], ['Furball', 'Poppy', 'Cosmo']);
	// (orange + green is Olive: no Canvas spot, the game's maker 2026-12-08. Earth Protector's banner is still assumed: Green, 2 greens.)
	const kO = R.PETS.find((p) => p.name === 'Mega Dino').c.indexOf('O');
	A(R.trueColor(S, 'a0').c === null && J(R.trueColor(S, 'a0').cs) === J([]) && R.trueColor(S, 'a0').name === 'Olive', 'Mega Dino as printed (orange + green) is Olive: no Canvas spot');
	turnOf(S, 'a', ['G']); paint(S, 'a', 'a0', kO, 'G'); act(S, 'a', { t: 'move', pet: 'a0' });
	A(S.canvas.G.includes('a0') && pw(S, 'a0', 'earthProtector').on && pw(S, 'a0', 'earthProtector').banner === 'GG', 'painted green + green, Mega Dino moves to the green spot: Earth Protector (Green) on');
	turnOf(S, 'b', ['G']); paint(S, 'b', 'b0', 1, 'G'); place(S, 'b0', 'R');   // (a Rival on the Canvas, off the green spot, with green to throw)
	A(/Earth Protector/.test(act(S, 'b', { t: 'throw', from: 'b0', slot: 1, to: 'a1', toSlot: 0 }) || '') && act(S, 'b', { t: 'throw', from: 'b0', slot: 1, to: 'a0', toSlot: 0 }) === null, 'its owner\'s other Pets can\'t be splatted by Rivals (Mega Dino itself can)');
}
{   // a Quick power goes off when its Pet BECOMES the banner's blend, both swatches (Dino Might, assumed: Purple as 2 purples)
	const S = match(['Mega Dino', 'Furball', 'Mia'], ['Furball', 'Poppy', 'Cosmo']);
	A(fired(S, 'Dino Might') === 0 && !pw(S, 'a0', 'dinoMight').on, 'Mega Dino (Olive) at the start: Dino Might is off');
	const kG = R.PETS.find((p) => p.name === 'Mega Dino').c.indexOf('G');
	turnOf(S, 'a', ['P']); paint(S, 'a', 'a0', kG, 'P');
	A(R.trueColor(S, 'a0').name === 'Russet' && fired(S, 'Dino Might') === 0, 'painted orange + purple (Russet): one purple swatch is not the banner, Dino Might stays off');
	turnOf(S, 'a', ['P']); paint(S, 'a', 'a0', 1 - kG, 'P');
	A(R.trueColor(S, 'a0').c === 'P' && fired(S, 'Dino Might') === 1, 'painted purple + purple: Dino Might goes off', S.log.slice(-4));
}
{
	const S = match(['Narwhey', 'Furball', 'Mia'], ['Furball', 'Poppy', 'Cosmo']);
	turnOf(S, 'a', ['P']); paint(S, 'a', 'a0', 0, 'P');
	A(pw(S, 'a0', 'upstander').on, 'Narwhey purple: Upstander on');
	place(S, 'b0', 'G'); turnOf(S, 'b', ['B']); paint(S, 'b', 'b0', 0, 'B');
	A(act(S, 'b', { t: 'throw', from: 'b0', slot: 0, to: 'a1', toSlot: 1 }) === null && R.colorsOf(S, 'a1').join() === 'G,B' && S.pets.a0.slots[1].length === 1 && S.log.some((e) => e.t === 'upstander'), 'a Rival\'s throw at Furball hits Narwhey instead');
}
{
	const S = match(['Flowerbun', 'Furball', 'Mia'], ['Furball', 'Poppy', 'Cosmo']);
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 0, 'O'); turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 1, 'O');
	A(R.trueColor(S, 'a0').c === 'O' && pw(S, 'a0', 'sunnyDay').on, 'Flowerbun orange + orange: Sunny Day');
	place(S, 'b0', 'G'); turnOf(S, 'b', ['B']); paint(S, 'b', 'b0', 0, 'B');
	A(/warm/.test(act(S, 'b', { t: 'throw', from: 'b0', slot: 0, to: 'a0', toSlot: 0 }) || '') && !R.legal(S, 'b').some((a) => a.t === 'throw'), 'only warm colors can be thrown: blue can\'t');
}
// ---------- Sweet Scent: 2 Moves a turn while Flowerbun is on the Canvas; Little footprints
{
	const S = match(['Flowerbun', 'Poppy', 'Sunset'], ['Furball', 'Poppy', 'Cosmo']);   // (Poppy, red + blue = purple, can move; Mega Dino's orange + green no longer can)
	turnOf(S, 'a', ['R']); paint(S, 'a', 'a0', 1, 'R');
	A(act(S, 'a', { t: 'move', pet: 'a0' }) === null && !S.used.move && act(S, 'a', { t: 'move', pet: 'a1' }) === null && S.used.move && /moved/.test(act(S, 'a', { t: 'move', pet: 'a2' }) || ''), 'Flowerbun red on the Canvas: a second Move this turn, not a third');
}
// ---------- the third printing, batch 1 (rules 15): Chicky, Perica and Fuki as their cards print them
{
	const S = match(['Perica', 'Furball', 'Mia'], ['Crinkle', 'Poppy', 'Furball']);   // (Crinkle, blue + purple)
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B');   // Perica: green + blue -> blue + blue (Blue)
	A(S.choice && /Cloud Walk/.test(S.choice.prompt) && S.choice.opts.length > 0 && S.choice.opts.every((o) => !o.v || ['G', 'B', 'P'].includes(S.cards[o.v.card || o.v.cid || o.v.c] ? S.cards[o.v.card || o.v.cid || o.v.c].c : o.v.color || 'G')), 'Perica turns Blue: Cloud Walk offers a cool color from the deck', S.choice && S.choice.opts.slice(0, 3));
	const k = S.choice.opts.findIndex((o) => o.v && o.v.uid === 'a2');
	const deck0 = R.playerOf(S, 'a').deck.length;
	act(S, 'a', { t: 'choose', i: k >= 0 ? k : 0 });
	A(!S.choice && R.playerOf(S, 'a').deck.length === deck0 - 1 && ['G', 'B', 'P'].some((c) => R.colorsOf(S, 'a2').includes(c)), 'Cloud Walk paints Mia with it, out of the deck', R.colorsOf(S, 'a2'));
	act(S, 'a', { t: 'move', pet: 'a0' });
	A(S.pw.blocked.B === 'a0' && R.view(S, null).pets.a0.powers.find((x) => x.key === 'littleFootprints').banner === null, 'Perica moves to the blue spot: Little Footprints (always on) marks it');
	turnOf(S, 'b', ['B']); paint(S, 'b', 'b0', 1, 'B');
	A(R.trueColor(S, 'b0').c === 'B' && /footprints/.test(act(S, 'b', { t: 'move', pet: 'b0' }) || ''), 'no other Pet can move to that spot for the rest of the game');
}
// ---------- Ice Power (Sky): a Rival's Pets lose their powers until your next turn; Egg Shell (Buttermilk) on the Palette
// (rules 17, where it did not go off at the start; rules 18's start is below)
{
	const S = match(['Chicky', 'Furball', 'Mia'], ['Narbubble', 'Poppy', 'Cosmo'], true, 'pw', 17);
	A(fired(S, 'Ice Power') === 0 && pw(S, 'a0', 'icePower').banner === 'BW', 'rules 17: Chicky starts Sky (blue + white): Ice Power does not go off at the start');
	turnOf(S, 'b', ['W']); paint(S, 'b', 'b0', 1, 'W');   // (Narbubble Buttermilk: her Force Field is on)
	A(pw(S, 'b0', 'electricForceField').on, "set up: the Rival's Narbubble has her Force Field on");
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 0, 'Y');   // Chicky: yellow + white (Buttermilk)
	A(pw(S, 'a0', 'eggShell').on && pw(S, 'a0', 'eggShell').banner === 'YW', 'Chicky turns Buttermilk: Egg Shell is on');
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B');   // and Sky again
	A(fired(S, 'Ice Power') === 1 && S.pw.muted.b === 'a' && !pw(S, 'b0', 'electricForceField').on, "Chicky turns Sky again: Ice Power (1 Rival: no question); Narbubble's Force Field is off");
	act(S, 'a', { t: 'pass' });
	A(R.curPlayer(S).seat === 'b' && S.pw.muted.b, "it lasts through the Rival's turn");
	act(S, 'b', { t: 'pass' });
	A(!S.pw.muted.b && pw(S, 'b0', 'electricForceField').on && S.log.some((e) => e.t === 'thaw'), "and ends when Chicky's owner's next turn starts");
}
// ---------- RULES 18: a Quick power in the Pet's OWN colors goes off when it comes into play (the maker, Dan, 2026-12-21:
// "the Pets would essentially 'turn that color' when they come into play. So basically at the start of the game if
// they're on your Palette, or upon hitting the Palette if they're in your extra pets zone")
{
	const own = R.PETS.flatMap((p) => [p, p.alt].filter(Boolean).flatMap((x) => (x.powers || []).filter((w) => w.type === 'quick' && w.banner === R.blendKey(x.c[0], x.c[1])).map((w) => x.name + ':' + w.key)));
	A(R.RP_RULES_REV >= 18 && own.includes('Chicky:icePower') && own.includes('Fuki:hide'), 'the Quick powers printed in their own Pet\'s colors (' + own.join(', ') + ')');
	// Chicky on her painter's Palette at the start: Ice Power goes off at once; the Rival's Pets are quiet a full round
	for (const seed of ['s1', 's2', 's5', 's9']) {   // (Bo first in s1 and s2, Ann first in s5 and s9)
		const S = match(['Chicky', 'Furball', 'Mia'], ['Narbubble', 'Poppy', 'Cosmo'], true, seed, 18);   // (rules 18 itself; 19 adds Game Start: rainbowpets_gamestart_test)
		const first = R.curPlayer(S).seat;
		A(S.rev === 18 && fired(S, 'Ice Power') === 1 && S.pw.muted.b === 'a' && !pw(S, 'b0', 'electricForceField').on, `[${seed}, ${first} first] Chicky starts on the Palette, Sky: Ice Power goes off at the start; Bo's Pets have no powers`);
		if (first === 'a') { act(S, 'a', { t: 'pass' }); A(S.pw.muted.b === 'a', `[${seed}] Ann went first: it lasts through Bo's first turn`); act(S, 'b', { t: 'pass' }); }
		else { act(S, 'b', { t: 'pass' }); }
		A(!S.pw.muted.b && fired(S, 'Ice Power') === 1, `[${seed}] and it ends when Ann's next turn starts; it does not go off again`);
	}
	// the same match on rules 17 (a replay of then): nothing at the start
	const old = match(['Chicky', 'Furball', 'Mia'], ['Narbubble', 'Poppy', 'Cosmo'], true, 's1', 17);
	A(fired(old, 'Ice Power') === 0 && !old.pw.muted.b, 'rules 17 (a replay made before): Ice Power does not go off at the start');
	// Fuki on the Palette at the start: Hide asks her painter which Pet to hide under (her painter, no one else)
	const F = match(['Fuki', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball'], true, 's2');
	A(F.choice && F.choice.seat === 'a' && /Hide/.test(F.choice.prompt) && R.view(F, 'a').choice.opts.length === 3 && R.view(F, 'b').choice.opts === null, 'Fuki starts on the Palette: Hide asks Ann which Pet to hide her under, at the start (Bo sees she is choosing, not what)', F.choice);
	// one in the extra zone at the start: nothing yet; it goes off when it comes onto the Palette
	const X = match(['Furball', 'Mia', 'Poppy', 'Chicky'], ['Narbubble', 'Poppy', 'Cosmo'], true, 's1');
	const ch = Object.keys(X.pets).find((u) => X.pets[u].owner === 'a' && R.view(X, null).pets[u].name === 'Chicky');
	A(R.whereIs(X, ch).zone === 'extra' && fired(X, 'Ice Power') === 0, 'Chicky in the extra zone at the start: Ice Power waits');
	lift(X, 'a0'); R.playerOf(X, 'a').wiped.push('a0'); turnOf(X, 'a');
	A(act(X, 'a', { t: 'extra', pet: ch, spot: 0 }) === null && fired(X, 'Ice Power') === 1 && X.pw.muted.b === 'a', 'Chicky comes onto the Palette from the extra zone: Ice Power goes off as she lands');
	// a match with no such Pet starts just as it did on rules 17
	const a18 = match(['Beeza', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Perica'], true, 's3', 18), a17 = match(['Beeza', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Perica'], true, 's3', 17);
	A(J({ ...a18, rev: 0 }) === J({ ...a17, rev: 0 }), 'a match with none of them starts exactly as on rules 17');
}
// ---------- Transform: Sundown (Sunset Indigo: blue + purple, her card) -> Luna; Shadow Sneak moves without the turn's Move
{
	const S = match(['Sunset', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B');
	A(fired(S, 'Sundown') === 0 && !S.pets.a0.f && pw(S, 'a0', 'sundown').banner === 'BP' && pw(S, 'a0', 'colorfulLight').banner === 'OY', 'Sunset blue + yellow: not Indigo yet (her card: Colorful Light is Saffron, Sundown is Indigo)');
	turnOf(S, 'a', ['P']); paint(S, 'a', 'a0', 1, 'P');
	const v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Sundown') === 1 && S.pets.a0.f === 1 && v.name === 'Luna' && v.printed.join() === 'B,P' && v.stacks.join() === '0,0' && R.playerOf(S, 'a').scrap.length === 2 && S.log.some((e) => e.t === 'transform'), 'Sunset turns Indigo: she transforms into Luna (blue + purple); the cards on her are scrapped');
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 1, 'B');
	A(R.trueColor(S, 'a0').c === 'B' && pw(S, 'a0', 'shadowSneak').on && act(S, 'a', { t: 'move', pet: 'a0' }) === null && !S.used.move && S.used.free.includes('a0'), 'Luna blue moves to the Canvas with Shadow Sneak: the turn\'s Move is still there');
	const back = R.replay({ setup: { seed: 'pw', seats: [{ name: 'Ann', pets: ['p10', 'p3', 'p4'] }, { name: 'Bo', pets: ['p13', 'p5', 'p3'] }], opts: { powers: true } }, actions: [] });
	A(back && !back.pets.a0.f, '(a new match starts on the printed side)');
}
// (Fly Around was Fluffy's sheet power; her card prints Gentle Glide and Zap!: they come with the next batch.)
// ---------- Hide, and being revealed
{
	const S = match(['Fuki', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball'], true, 'pw', 17);
	turnOf(S, 'a', ['G']); paint(S, 'a', 'a0', 0, 'G');   // Fuki: blue + white -> green + white
	A(!S.choice, 'rules 17: Fuki starts Sky (her own colors): Hide waits');
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B');   // and Sky again
	A(S.choice && /Hide/.test(S.choice.prompt) && S.choice.opts.some((o) => o.v === 'a1'), 'Fuki turns Sky (blue + white, her card): Hide asks which Pet to hide under');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === 'a1') });
	A(!R.inPlay(S, 'a0') && R.whereIs(S, 'a0').zone === 'palette' && S.pw.hidden.a0 && R.view(S, 'b').pets.a0.hidden, 'Fuki is hidden under Furball (out of play)');
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a1', 0, 'B'); act(S, 'a', { t: 'move', pet: 'a1' });
	A(R.inPlay(S, 'a0') && !S.pw.hidden.a0 && S.log.some((e) => e.t === 'reveal' && e.uid === 'a0'), 'Furball moves away: Fuki is revealed');
}
// ---------- Lightning Strike transforms Narbubble; Bubbleshield's Bubble Charge goes off at once
{
	const S = match(['Narbubble', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	R.playerOf(S, 'b').scrap.push(...R.playerOf(S, 'b').deck.splice(0, 3).filter((c) => S.cards[c].c !== 'N'));
	const nb = R.playerOf(S, 'b').scrap.length;
	turnOf(S, 'a', ['P']); paint(S, 'a', 'a0', 0, 'P');
	A(fired(S, 'Lightning Strike') === 0, 'Narbubble purple + blue (Indigo): not Lavender yet');
	turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 1, 'W');
	if (S.choice) act(S, 'a', { t: 'choose', i: S.choice.opts.length - 1 });
	const v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Lightning Strike') === 1 && v.name === 'Bubbleshield' && fired(S, 'Bubble Charge') === 1 && nb > 0 && R.playerOf(S, 'b').scrap.length < nb && S.log.some((e) => e.t === 'charge' && e.k === nb), 'Narbubble Lavender (purple + white, her card): Lightning Strike, transform; Bubbleshield, printed Lavender, takes the Rival\'s scrap pile at once', { nb, sb: R.playerOf(S, 'b').scrap.length, log: S.log.slice(-9).map((e) => e.t + ':' + (e.k ?? e.name ?? '')) });
}
// ---------- Lightning Shield: wiped out, Bubbleshield throws its colors
{
	const S = match(['Narbubble', 'Furball', 'Mia'], ['Palee', 'Poppy', 'Furball']);   // (not Cosmo: splatted, he would transform)
	S.pets.a0.f = 1; S.pw.prev.a0 = 3;   // (already Bubbleshield: purple + white)
	place(S, 'b0', 'P');
	turnOf(S, 'a', ['R', 'Y']); paint(S, 'a', 'a0', 1, 'R');   // purple + red: nothing yet
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 0, 'Y');        // yellow + red = orange
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B');        // blue + red: purple... (choose a wipe)
	turnOf(S, 'a', ['G']); paint(S, 'a', 'a0', 0, 'G');        // green + red: opposites
	A(R.whereIs(S, 'a0').zone === 'wiped' && S.choice && /Lightning Shield/.test(S.choice.prompt), 'Bubbleshield wiped out: Lightning Shield asks where its colors go', S.choice && S.choice.prompt);
	const k = S.choice.opts.findIndex((o) => o.v && o.v.uid === 'b0');
	const before = S.pets.b0.slots[0].length + S.pets.b0.slots[1].length;
	act(S, 'a', { t: 'choose', i: k });
	A(S.pets.b0.slots[0].length + S.pets.b0.slots[1].length === before + 1 || R.whereIs(S, 'b0').zone === 'wiped', 'one thrown at Palee');
	for (let i = 0; i < 10 && S.choice; i++) act(S, 'a', { t: 'choose', i: S.choice.opts.length - 1 });
	A(!S.choice, 'the rest let drop');
}
// ---------- Bamboo Sword (Sushfang orange): wipe out 1 Pet; Sushfang can't be wiped out until its owner's next turn
{
	const S = match(['Sushpan', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	S.pets.a0.f = 1; S.pw.prev.a0 = 0;   // (Sushfang: red + black)
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 0, 'O'); turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 1, 'O');
	A(S.choice && /Bamboo Sword/.test(S.choice.prompt) && S.pw.guard.a0 === 'a', 'Sushfang orange: Bamboo Sword asks which Pet to wipe out');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === 'b1') });
	A(R.playerOf(S, 'b').wiped.includes('b1'), 'Poppy is wiped out');
	act(S, 'a', { t: 'pass' });
	A(S.pw.guard.a0 && R.curPlayer(S).seat === 'b', 'Sushfang guarded through the Rival\'s turn');
	act(S, 'b', { t: 'pass' });
	A(!S.pw.guard.a0, 'and not after');
}
// ---------- RULES REV 4: the printed powers of Mia, Seven Sisters / Blob and Banini / Golden Banini (the maker's cards)
{   // Mia (yellow + white): Flying Friend (Quick, Sky) heals; Lightning Glow (Constant, Yellow) shows her Rivals' hands
	const S = match(['Mia', 'Furball', 'Poppy', 'Cosmo'], ['Palee', 'Poppy', 'Cosmo']);
	A(pw(S, 'a0', 'flyingFriend').banner === 'BW' && pw(S, 'a0', 'lightningGlow').banner === 'YY' && !pw(S, 'a0', 'flyingFriend').assumed && !R.view(S, null).players[1].shown, 'Mia as printed: Flying Friend is Sky, Lightning Glow is Yellow (2 yellows); nobody plays with a hand shown');
	wipeOut(S, 'a1'); turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B');
	A(fired(S, 'Flying Friend') === 1 && R.playerOf(S, 'a').extra.includes('a1'), 'Mia Sky (blue over her yellow): Flying Friend heals her wiped-out Pet');
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 0, 'Y'); turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 1, 'Y');
	const hb = R.playerOf(S, 'b').hand.map((c) => S.cards[c].c), va = R.view(S, 'a'), vb = R.view(S, 'b'), vn = R.view(S, null);
	A(pw(S, 'a0', 'lightningGlow').on && J(va.players[1].shown) === J(hb) && J(vn.players[1].shown) === J(hb) && !va.players[0].shown && !vb.players[0].shown && vb.players[0].hand === null, 'Mia yellow + yellow: her Rival plays with their hand shown to everybody; her own painter does not', [va.players[1].shown, hb]);
	turnOf(S, 'a', ['R']); paint(S, 'a', 'a0', 1, 'R');
	A(!R.view(S, 'a').players[1].shown, 'no longer Yellow: the hand is hidden again');
}
{   // Seven Sisters (orange + green): Four Seasons (Quick, Green = 2 greens), Rainy Season (Quick, Turquoise) -> Blob
	const S = match(['Seven Sisters', 'Furball', 'Poppy'], ['Poppy', 'Narbubble', 'Cosmo']);
	const kO = R.PETS.find((p) => p.name === 'Seven Sisters').c.indexOf('O');
	turnOf(S, 'a', ['G']); paint(S, 'a', 'a0', kO, 'G');
	A(fired(S, 'Four Seasons') === 1 && R.playerOf(S, 'a').hand.length === 4, 'Seven Sisters green + green: Four Seasons draws until 4 cards are in hand (0 held: 4 drawn)');
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', kO, 'B');
	const v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Rainy Season') === 1 && v.name === 'Blob' && v.printed.join() === 'G,B' && v.powers.length === 1 && v.powers[0].key === 'boilingWater' && v.powers[0].on, 'blue + green (Turquoise): Rainy Season, she transforms into Blob, whose Boiling Water has no banner');
	// Blob on the Canvas: another Pet that moves to the Canvas is wiped out; one that covers Blob is not
	place(S, 'a0', 'G');
	turnOf(S, 'b', []);
	A(act(S, 'b', { t: 'move', pet: 'b0' }) === null && R.playerOf(S, 'b').wiped.includes('b0') && S.log.some((e) => e.t === 'boil' && e.uid === 'a0' && e.hit === 'b0') && !S.canvas.P.length, 'Blob on the Canvas: a Rival' + "'" + 's Poppy moves to the purple spot and is wiped out (Boiling Water)');
	turnOf(S, 'b', []);
	A(act(S, 'b', { t: 'move', pet: 'b1' }) === null && S.canvas.G.join() === 'a0,b1' && !R.playerOf(S, 'b').wiped.includes('b1') && !R.inPlay(S, 'a0'), 'Narbubble (Green) moves onto Blob' + "'" + 's own spot: Blob is covered, out of play, and boils nobody');
}
{   // Banini (green + white): Flutter By (Quick, Lime), Peel Press (Quick, Yellow) -> Golden Banini: Solid Gold Armor
	const S = match(['Banini', 'Furball', 'Poppy'], ['Poppy', 'Narbubble', 'Palee']);
	const A_ = R.playerOf(S, 'a');
	turnOf(S, 'a', ['Y']);
	{ const k = A_.deck.findIndex((c) => S.cards[c].c === 'R'); A_.deck.push(A_.deck.splice(k, 1)[0]); }   // (a red on top of her deck)
	const n0 = A_.hand.length;
	paint(S, 'a', 'a0', 1, 'Y');
	A(fired(S, 'Flutter By') === 1 && A_.hand.length === n0 && S.pw.ward.a === 'R' && S.log.some((e) => e.t === 'show' && e.c === 'R') && R.view(S, 'b').pw.ward.a === 'R', 'Banini green + yellow (Lime): Flutter By draws 1 card and shows it (red): her painter' + "'" + 's Pets are warded from red', S.pw.ward);
	turnOf(S, 'b', ['R', 'B']); place(S, 'a1', 'G'); paint(S, 'b', 'b0', 0, 'R');
	A(/Flutter By/.test(act(S, 'b', { t: 'throw', from: 'b0', slot: 0, to: 'a1', toSlot: 0 }) || '') && !R.legal(S, 'b').some((x) => x.t === 'throw' && x.from === 'b0' && x.slot === 0 && S.pets[x.to].owner === 'a') && !R.legal(R.fromView(R.view(S, 'b')), 'b').some((x) => x.t === 'throw' && x.slot === 0 && x.from === 'b0' && x.to === 'a1'), 'a Rival cannot splat her Pets with red (the engine and an online page both say so)');
	turnOf(S, 'b', ['B']); paint(S, 'b', 'b1', 0, 'B');
	A(act(S, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a1', toSlot: 0 }) === null, 'another color still lands');
	S.cur = 1; act(S, 'b', { t: 'pass' });
	A(R.curPlayer(S).seat === 'a' && !S.pw.ward, 'it ends when her painter' + "'" + 's next turn starts');
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 0, 'Y');
	const v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Peel Press') === 1 && v.name === 'Golden Banini' && v.printed.join() === 'Y,Y' && v.powers[0].key === 'solidGoldArmor' && v.powers[0].on, 'yellow + yellow: Peel Press, she transforms into Golden Banini (printed 2 yellows: Solid Gold Armor is on)');
	place(S, 'a0', 'Y'); turnOf(S, 'b', ['B']); paint(S, 'b', 'b2', 0, 'B');
	const sb = R.playerOf(S, 'b').scrap.length;
	A(act(S, 'b', { t: 'throw', from: 'b2', slot: 0, to: 'a0', toSlot: 0 }) === null && R.colorsOf(S, 'a0').join() === 'Y,Y' && S.log.some((e) => e.t === 'zap' && e.uid === 'a0') && R.playerOf(S, 'b').scrap.length === sb + 1, 'a color thrown at Golden Banini is scrapped (Solid Gold Armor)');
}
// ---------- RULES REV 5: Poppy / Sunshine Poppy, Palee, Lightning Ball / Rainbow Star (the maker's cards)
{   // Poppy (red + blue): Playtime (Quick, Scarlet) moves a color; Here Comes the Sun (Quick, Saffron) -> Sunshine Poppy
	const S = match(['Poppy', 'Furball', 'Cosmo'], ['Narbubble', 'Lightning Ball', 'Cosmo']);
	turnOf(S, 'b', ['G']); paint(S, 'b', 'b2', 0, 'G');   // (a green on the Rival's Cosmo, to move)
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 1, 'O');
	A(fired(S, 'Playtime') === 1 && S.choice && /Playtime: move a color from which Pet/.test(S.choice.prompt), 'Poppy red + orange (Scarlet): Playtime asks which color to move', S.choice && S.choice.prompt);
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'b2') });
	A(S.choice && /put the green on which Pet/.test(S.choice.prompt), 'then where to put it');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'a1' && o.v.slot === 1) });
	A(!S.choice && !S.pets.b2.slots[0].length && R.colorsOf(S, 'a1').join() === 'G,G', 'the green goes from the Rival' + "'" + 's Cosmo onto my Furball (green + green now)');
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 0, 'Y');
	const v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Here Comes the Sun') === 1 && v.name === 'Sunshine Poppy' && v.printed.join() === 'O,Y' && v.powers.length === 1 && v.powers[0].key === 'flowerShield' && v.powers[0].on, 'yellow + orange (Saffron): Here Comes the Sun, she transforms into Sunshine Poppy (Flower Shield, no banner)');
	// Flower Shield: a Rival's power cannot scrap my Pets' colors (Narbubble's Lightning Strike finds nothing of mine to scrap)
	turnOf(S, 'b', ['P']); paint(S, 'b', 'b0', 0, 'P'); turnOf(S, 'b', ['W']); paint(S, 'b', 'b0', 1, 'W');
	A(fired(S, 'Lightning Strike') === 1 && (!S.choice || !S.choice.opts.some((o) => o.v && S.pets[o.v.uid].owner === 'a')) && R.colorsOf(S, 'a1').join() === 'G,G', 'Flower Shield: the Rival' + "'" + 's Lightning Strike may not scrap a color from any of my Pets', S.choice && S.choice.opts.map((o) => o.label));
}
{   // Palee (orange + purple): Petal Fly (painted: a free Move), Soak Up the Sun (not painted at the end of my turn)
	const S = match(['Palee', 'Furball', 'Cosmo'], ['Narbubble', 'Lightning Ball', 'Cosmo']);
	const P = R.playerOf(S, 'a'), kP = R.PETS.find((p) => p.name === 'Palee').c.indexOf('P');
	turnOf(S, 'a', []);
	act(S, 'a', { t: 'pass' });
	A(!S.choice && R.curPlayer(S).seat === 'b' && fired(S, 'Soak Up the Sun') === 0, 'Palee not painted, but my scrap pile is empty: the turn just ends');
	turnOf(S, 'a', []); P.scrap.push(P.deck.splice(P.deck.findIndex((c) => S.cards[c].c === 'O'), 1)[0]);
	act(S, 'a', { t: 'pass' });
	A(S.choice && S.choice.seat === 'a' && /Soak Up the Sun: take which color/.test(S.choice.prompt) && R.curPlayer(S).seat === 'a' && R.toAct(S) === 'a', 'with an orange in my scrap pile: at the end of my turn Soak Up the Sun asks, and the turn waits', S.choice && S.choice.prompt);
	act(S, 'a', { t: 'choose', i: 0 });
	A(S.choice && /paint with the orange/.test(S.choice.prompt) && S.choice.opts.every((o) => !o.v || o.v.uid === 'a0'), 'only Palee can be painted with it');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.slot === kP) });
	A(!S.choice && R.colorsOf(S, 'a0').join() === 'O,O' && !P.scrap.length && R.curPlayer(S).seat === 'b' && !S.ending, 'answered: Palee is orange + orange, the card left my scrap pile, and now the turn passes');
	turnOf(S, 'a', []);
	const free = pw(S, 'a0', 'petalFly').on && act(S, 'a', { t: 'move', pet: 'a0' }) === null && S.canvas.O.includes('a0') && !S.used.move && S.used.free.includes('a0');
	A(free, 'Petal Fly: painted, Palee moves to the Canvas without using the turn' + "'" + 's Move');
	act(S, 'a', { t: 'pass' });
	A(!S.choice && fired(S, 'Soak Up the Sun') === 1, 'painted at the end of the turn: Soak Up the Sun does nothing');
	const T = match(['Palee', 'Furball', 'Cosmo'], ['Narbubble', 'Lightning Ball', 'Cosmo']);
	turnOf(T, 'a', []); T.pets.a0.slots = [[], []];
	A(!R.legal(T, 'a').some((x) => x.t === 'move' && x.pet === 'a0'), '(not painted, Palee is Russet: no Move at all)');
}
{   // Lightning Ball (yellow + blue): Super Lightning Strike (Quick, Orange = red + yellow), Thunder Clouds (Quick, Midnight) -> Rainbow Star
	const S = match(['Lightning Ball', 'Furball', 'Cosmo'], ['Narbubble', 'Seven Sisters', 'Cosmo']);
	for (const [u, c] of [['b0', 'G'], ['b1', 'P'], ['b2', 'O']]) { turnOf(S, 'b', [c]); paint(S, 'b', u, 0, c); }
	const kB = R.PETS.find((p) => p.name === 'Lightning Ball').c.indexOf('B');
	turnOf(S, 'a', ['R']); paint(S, 'a', 'a0', kB, 'R');
	// (the maker, 2026-12-09: "choose 1 player" is any painter, yourself too)
	A(fired(S, 'Super Lightning Strike') === 1 && S.choice && /whose Pets/.test(S.choice.prompt) && S.choice.opts.map((o) => o.v).join() === 'a,b', 'Lightning Ball red + yellow (the blend Orange): Super Lightning Strike asks which painter, me or my Rival', S.choice && S.choice.prompt);
	act(S, 'a', { t: 'choose', i: 1 });
	A(S.choice && /scrap 1 color \(1 of 2\)/.test(S.choice.prompt) && S.choice.opts.every((o) => !o.v || S.pets[o.v.uid].owner === 'b'), 'my Rival: scrap 1 color from 1 of their Pets, 1 of 2', S.choice && S.choice.prompt);
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'b0') });
	A(S.choice && /2 of 2/.test(S.choice.prompt) && !S.choice.opts.some((o) => o.v && o.v.uid === 'b0'), 'then a second color, from another of their Pets');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'b2') });
	A(!S.choice && !S.pets.b0.slots[0].length && !S.pets.b2.slots[0].length && S.pets.b1.slots[0].length === 1 && R.playerOf(S, 'b').scrap.length === 2, '2 of the Rival' + "'" + 's Pets lose a color each; the third keeps its own');
	turnOf(S, 'a', ['K']); paint(S, 'a', 'a0', 1 - kB, 'K'); turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', kB, 'B');
	const v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Thunder Clouds') === 1 && v.name === 'Rainbow Star' && v.printed.join() === 'R,B' && v.powers.map((x) => x.key).join() === 'makeHearts,rainbowWorld', 'black + blue (Midnight): Thunder Clouds, it transforms into Rainbow Star');
	// Make Hearts (Quick, Scarlet): a color from my scrap pile onto a Pet
	turnOf(S, 'a', ['O']);
	const sc = R.playerOf(S, 'a').scrap.map((c) => S.cards[c].c);
	paint(S, 'a', 'a0', 1, 'O');
	A(fired(S, 'Make Hearts') === 1 && S.choice && /Make Hearts: take which color from your scrap pile/.test(S.choice.prompt) && sc.length >= 2, 'Rainbow Star red + orange (Scarlet): Make Hearts asks which color of my scrap pile', sc);
	const took = S.choice.opts[0].label; act(S, 'a', { t: 'choose', i: 0 });
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'a1' && o.v.slot === 0) });
	A(!S.choice && S.pets.a1.slots[0].length === 1 && R.COLOR_NAME[R.colorsOf(S, 'a1')[0]] === took && R.playerOf(S, 'a').scrap.length === sc.length - 1, 'and paints my Furball with it');
	// Rainbow World (If/Then, no banner: the maker re-uploaded the card 2026-12-09, its type had been printed Constant): all 6 rainbow colors in hand wins
	{ const PETS = (await import('../../rainbowpets/js/pets.js')).PETS, rw = PETS.find((p) => p.name === 'Lightning Ball').alt.powers.find((x) => x.key === 'rainbowWorld'); A(rw.type === 'ifthen' && rw.banner == null, 'Rainbow World is an If/Then power, as the maker’s corrected card and sheet print it (it was listed Constant)', rw.type); }
	turnOf(S, 'a', ['R', 'O', 'Y', 'G', 'B']);
	act(S, 'a', { t: 'extra', pet: 'zz' });
	A(!S.over, '5 of the 6 colors in hand: not yet');
	// (my hand: the 5, and the purple is the next card I draw)
	{ const P = R.playerOf(S, 'a'); turnOf(S, 'a', ['R', 'O', 'Y', 'G', 'B']); const k = P.deck.findIndex((c) => S.cards[c].c === 'P'); P.deck.push(P.deck.splice(k, 1)[0]); }
	S.cur = 1; S.used = {}; act(S, 'b', { t: 'pass' });
	A(S.over && S.over.winner === 'a' && S.over.how === 'rainbow', 'I draw the purple at the start of my turn: red, orange, yellow, green, blue and purple in hand with Rainbow Star in play, Rainbow World wins the game', S.over);
}
// ---------- RULES REV 6: Furball / Rockball, Cosmo / Baaz, Crinkle / Crokle (the maker's cards): all 12 now play theirs
{   // Furball (green + blue): Shy Smile (Quick, Lime), Rock Star (Quick, Saffron) -> Rockball: Thud, Coast is Clear -> Furball
	const S = match(['Furball', 'Mia', 'Palee'], ['Poppy', 'Palee', 'Mia']);
	const A_ = R.playerOf(S, 'a');
	turnOf(S, 'a', ['Y']);
	{ const k = A_.deck.findIndex((c) => S.cards[c].c === 'R'); A_.deck.push(A_.deck.splice(k, 1)[0]); }
	paint(S, 'a', 'a0', 1, 'Y');
	A(fired(S, 'Shy Smile') === 1 && S.pw.bar.a === 'R' && S.log.some((e) => e.t === 'show' && e.c === 'R' && e.name === 'Shy Smile') && R.view(S, 'b').pw.bar.a === 'R', 'Furball green + yellow (Lime): Shy Smile draws 1 card and shows it (red)', S.pw.bar);
	turnOf(S, 'b', ['R', 'B']);
	A(/Shy Smile/.test(paint(S, 'b', 'b0', 0, 'R') || '') && !R.legal(S, 'b').some((x) => x.t === 'paint' && S.cards[x.card].c === 'R') && !R.legal(R.fromView(R.view(S, 'b')), 'b').some((x) => x.t === 'paint' && x.card === card(S, 'b', 'R')) && paint(S, 'b', 'b0', 0, 'B') === null, 'her Rival cannot paint with red (the engine and an online page both say so); blue is fine');
	turnOf(S, 'a', ['R']);
	A(paint(S, 'a', 'a1', 0, 'R') === null, 'her own painter can');
	S.cur = 1; S.used = {}; act(S, 'b', { t: 'pass' });
	A(R.curPlayer(S).seat === 'a' && !S.pw.bar, 'it ends when her painter' + "'" + 's next turn starts');
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 0, 'O');
	let v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Rock Star') === 1 && v.name === 'Rockball' && v.printed.join() === 'K,W' && R.inPlay(S, 'a0') && v.powers.map((x) => x.key).join() === 'thud,coastIsClear' && S.log.some((e) => e.t === 'saved' && e.uid === 'a0'), 'orange + yellow (Saffron): Rock Star, she transforms into Rockball (printed black + white, and not wiped out: Thud)', v.name);
	// Thud: only an orange splat wipes Rockball out
	place(S, 'a0', 'Y');
	turnOf(S, 'b', ['W']); paint(S, 'b', 'b1', 0, 'W');
	A(act(S, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a0', toSlot: 0 }) === null && R.colorsOf(S, 'a0').join() === 'W,W' && R.inPlay(S, 'a0') && !A_.wiped.includes('a0'), 'splatted white on her black (2 whites, a wipe-out for any other Pet): Rockball stays');
	turnOf(S, 'a', ['G']); paint(S, 'a', 'a0', 0, 'G'); turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 1, 'B');
	v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Coast is Clear') === 1 && v.name === 'Furball' && !S.pets.a0.f && v.printed.join() === 'G,B' && v.stacks.join() === '0,0' && v.powers.map((x) => x.key).join() === 'shySmile,rockStar', 'green + blue (Turquoise): Coast is Clear, Rockball transforms BACK into Furball (her cards scrapped)');
	const T = match(['Furball', 'Mia', 'Palee'], ['Poppy', 'Palee', 'Mia']);
	T.pets.a0.f = 1; T.pw.prev.a0 = 1; place(T, 'a0', 'Y');
	turnOf(T, 'b', ['O']); paint(T, 'b', 'b1', 0, 'O');
	A(act(T, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a0', toSlot: 1 }) === null && R.playerOf(T, 'a').wiped.includes('a0') && T.log.some((e) => e.t === 'wipe' && e.uid === 'a0' && e.why === 'thud'), 'splatted ORANGE: Rockball is wiped out');
	// (the maker, Dan, 2026-12-24: "Thud also protects it from powers that would wipe it out") a Rival's Blob boils every Pet
	// that moves to the Canvas: not Rockball
	const U = match(['Furball', 'Mia', 'Palee'], ['Seven Sisters', 'Palee', 'Mia']);
	U.pets.a0.f = 1; U.pw.prev.a0 = 1; U.pets.b0.f = 1; place(U, 'b0', 'G');
	turnOf(U, 'a', ['Y']); paint(U, 'a', 'a0', 0, 'Y'); turnOf(U, 'a', ['Y']); paint(U, 'a', 'a0', 1, 'Y');
	A(R.trueColor(U, 'a0').c === 'Y' && act(U, 'a', { t: 'move', pet: 'a0' }) === null && U.log.some((e) => e.t === 'boil' && e.hit === 'a0') && R.inPlay(U, 'a0') && U.canvas.Y.includes('a0') && !R.playerOf(U, 'a').wiped.includes('a0'), "Rockball moves to the Canvas past a Rival's Blob: Boiling Water can't wipe it out (Thud)", U.log.slice(-4).map((e) => e.t));
}
{   // Cosmo (blue + purple): Hide Away (can't move or throw), Found You! (splatted -> Baaz); Baaz: Throw Hands, Car Crash
	const S = match(['Cosmo', 'Mia', 'Palee'], ['Poppy', 'Palee', 'Mia']);
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 1, 'B');
	A(R.trueColor(S, 'a0').c === 'B' && /Hide Away/.test(act(S, 'a', { t: 'move', pet: 'a0' }) || '') && !R.legal(S, 'a').some((x) => (x.t === 'move' && x.pet === 'a0') || (x.t === 'throw' && x.from === 'a0')) && /Hide Away/.test(act(S, 'a', { t: 'throw', from: 'a0', slot: 1, to: 'a1', toSlot: 0 }) || ''), 'Cosmo blue + blue with a card on him: he can neither move to the Canvas nor throw (Hide Away)');
	// the order of events: splatted with a color that would wipe him out, Found You! comes first
	place(S, 'a0', 'B'); place(S, 'b1', 'G'); S.pets.b1.slots[0].push(R.playerOf(S, 'b').deck.pop());
	turnOf(S, 'b', ['O']); paint(S, 'b', 'b2', 1, 'O');   // (the Rival's Mia: orange over her white)
	A(R.mix('O', 'B').wipe && act(S, 'b', { t: 'throw', from: 'b2', slot: 1, to: 'a0', toSlot: 0 }) === null, 'a Rival splats orange onto his blue (orange + blue: a wipe-out)');
	const v = R.view(S, 'a').pets.a0;
	A(v.name === 'Baaz' && !R.playerOf(S, 'a').wiped.includes('a0') && v.stacks.join() === '0,0' && S.log.some((e) => e.t === 'power' && e.name === 'Found You!') && !S.log.some((e) => e.t === 'wipe' && e.uid === 'a0') && S.canvas.P.includes('a0'), 'blend, then powers, then wipe-outs: Found You! transforms him into Baaz before the wipe-out (the cards are scrapped; Baaz, red + blue, goes to the purple spot)', v.name);
	A(fired(S, 'Throw Hands') === 1 && S.choice && S.choice.seat === 'a' && /Throw Hands/.test(S.choice.prompt) && S.choice.opts.some((o) => o.v === 'b1' && /wiped out/.test(o.label)), 'Baaz is printed red + blue (the blend Purple): Throw Hands goes off at once, and asks which Pet to move off the Canvas', S.choice && S.choice.opts.map((o) => o.label));
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === 'b1') });
	A(R.playerOf(S, 'b').wiped.includes('b1') && !S.canvas.G.length, 'the Rival' + "'" + 's painted Palee is moved off the Canvas: it has a color card on it, so it is wiped out');
	const T = match(['Cosmo', 'Mia', 'Palee'], ['Poppy', 'Palee', 'Mia']);
	T.pets.a0.f = 1; T.pw.prev.a0 = 1; place(T, 'b1', 'G');
	turnOf(T, 'a', []);
	A(act(T, 'a', { t: 'move', pet: 'a0' }) === null && T.canvas.P.includes('a0') && T.choice && /Car Crash/.test(T.choice.prompt) && !T.choice.opts.some((o) => o.v === 'a0'), 'Baaz moves to the Canvas: Car Crash asks which OTHER Pet to move off it');
	act(T, 'a', { t: 'choose', i: T.choice.opts.findIndex((o) => o.v === 'b1') });
	A(!T.canvas.G.length && R.whereIs(T, 'b1').zone === 'palette' && !R.playerOf(T, 'b').wiped.length, 'the unpainted Palee goes back to its Palette (not wiped out)');
}
{   // Crinkle (blue + purple): Switchmo (Quick, Russet), Painto (Quick, Magenta) -> Crokle: Blowboom, Topow
	const S = match(['Crinkle', 'Mia', 'Palee'], ['Poppy', 'Palee', 'Mia']);
	turnOf(S, 'a', ['G']); paint(S, 'a', 'a1', 0, 'G');
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 0, 'O');
	A(fired(S, 'Switchmo') === 1 && S.choice && /Switchmo/.test(S.choice.prompt), 'Crinkle orange + purple (Russet): Switchmo asks for 2 Pets');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === 'a1') });
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === 'b0') });
	A(!S.choice && R.view(S, 'a').pets.a1.stacks.join() === '0,0' && R.colorsOf(S, 'b0').join() === 'G,B' && S.log.some((e) => e.t === 'swap'), 'my Mia and the Rival' + "'" + 's Poppy swap colors: the green card is on Poppy now, Mia has none');
	place(S, 'b1', 'G'); place(S, 'a2', 'O');
	turnOf(S, 'a', ['R', 'Y']); paint(S, 'a', 'a0', 0, 'R');
	A(fired(S, 'Painto') === 1 && S.choice && /Painto: paint 1 Pet/.test(S.choice.prompt) && S.choice.opts.some((o) => o.v && S.pets[o.v.uid].owner === 'b') && S.choice.opts.some((o) => o.v && S.pets[o.v.uid].owner === 'a') && !S.pets.a0.f, 'red + purple (Magenta): Painto first asks to paint 1 Pet, mine or a Rival\'s (the maker, 2026-12-09)');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'a1' && o.v.slot === 1) });
	const v = R.view(S, 'a').pets.a0;
	A(v.name === 'Crokle' && R.colorsOf(S, 'a1').join() === 'Y,Y' && v.powers.map((x) => x.key).join() === 'blowboom,topow', 'my Mia is painted yellow, then Crinkle transforms into Crokle');
	A(fired(S, 'Blowboom') === 1 && R.WHEEL.every((c) => !S.canvas[c].length) && R.whereIs(S, 'b1').zone === 'palette' && R.whereIs(S, 'a2').zone === 'palette' && S.log.some((e) => e.t === 'boom' && e.k === 2), 'Crokle is printed red + purple (Magenta): Blowboom goes off at once, every Pet is moved off the Canvas, to its own Palette');
	// Topow: a Pet that would cover Crokle goes under it
	place(S, 'a0', 'P');
	turnOf(S, 'b', []);
	A(act(S, 'b', { t: 'move', pet: 'b0' }) !== null, '(the Rival' + "'" + 's Poppy, green + blue now, has no spot)');
	S.pets.b0.slots = [[], []];
	A(act(S, 'b', { t: 'move', pet: 'b0' }) === null && S.canvas.P.join() === 'b0,a0' && R.inPlay(S, 'a0') && !R.inPlay(S, 'b0') && S.log.some((e) => e.t === 'topow' && e.uid === 'a0' && e.under === 'b0'), 'Poppy (Purple) moves to the purple spot where Crokle is: Topow, Crokle covers her instead', S.canvas.P);
}
{   // a match begun on rules rev 3 (before these powers were built) plays those Pets as it was dealt: without them
	const setup = { seed: 'r3', rev: 3, seats: [{ name: 'Ann', pets: ['Mia', 'Seven Sisters', 'Banini'].map(id) }, { name: 'Bo', pets: ['Beeza', 'Sunset', 'Cosmo'].map(id) }], opts: { powers: true } };
	const S = R.newMatch(setup), V = R.view(S, 'a');
	A(S.rev === 3 && !V.pets.a0.powers && !V.pets.a1.powers && !V.pets.a2.powers && V.pets.b0.powers.length === 2, 'a rev 3 match: Mia, Seven Sisters and Banini have no powers (Beeza keeps hers)');
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a2', 1, 'Y'); turnOf(S, 'a', ['Y']); paint(S, 'a', 'a2', 0, 'Y');
	A(!S.pets.a2.f && !S.log.some((e) => e.t === 'power') && R.view(S, 'a').pets.a2.name === 'Banini', 'and Banini painted yellow + yellow does not transform in it');
	const now = R.newMatch({ ...setup, rev: undefined }), Vn = R.view(now, 'a');
	const s4 = R.newMatch({ seed: 'r4', rev: 4, seats: [{ name: 'Ann', pets: ['Poppy', 'Palee', 'Lightning Ball'].map(id) }, { name: 'Bo', pets: ['Mia', 'Banini', 'Cosmo'].map(id) }], opts: { powers: true } }), V4 = R.view(s4, 'a');
	A(s4.rev === 4 && !V4.pets.a0.powers && !V4.pets.a1.powers && !V4.pets.a2.powers && V4.pets.b0.powers.length === 2 && V4.pets.b1.powers.length === 2, 'a rev 4 match: Poppy, Palee and Lightning Ball have no powers yet; Mia and Banini have theirs');
	const s5 = R.newMatch({ seed: 'r5', rev: 5, seats: [{ name: 'Ann', pets: ['Furball', 'Cosmo', 'Crinkle'].map(id) }, { name: 'Bo', pets: ['Poppy', 'Palee', 'Mia'].map(id) }], opts: { powers: true } }), V5 = R.view(s5, 'a');
	A(s5.rev === 5 && !V5.pets.a0.powers && !V5.pets.a1.powers && !V5.pets.a2.powers && V5.pets.b0.powers.length === 2, 'a rev 5 match: Furball, Cosmo and Crinkle have no powers yet; Poppy has hers');
	A(now.rev === R.RP_RULES_REV && Vn.pets.a0.powers.length === 2 && Vn.pets.a1.powers.length === 2 && Vn.pets.a2.powers.length === 2, 'a new match has them');
}
// ---------- rules rev 7 (the maker's answers, 2026-12-09), and a rev 6 match that keeps the readings it was played on
{
	const mk = (rev, a, b) => R.newMatch({ seed: 'r7', rev, seats: [{ name: 'Ann', pets: a.map(id) }, { name: 'Bo', pets: b.map(id) }], opts: { powers: true } });
	const kOf = (name, col) => R.PETS.find((p) => p.name === name).c.indexOf(col);
	// a heal: any painter's wiped-out Pet
	for (const rev of [7, 6]) {
		const S = mk(rev, ['Beeza', 'Furball', 'Mia'], ['Palee', 'Poppy', 'Cosmo']);
		wipeOut(S, 'b1'); turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 0, 'W');
		if (rev === 7) {
			A(fired(S, 'Healing Sting') === 1 && S.choice && S.choice.opts.length === 2 && S.choice.opts[0].v === 'b1' && /Poppy \(Bo\)/.test(S.choice.opts[0].label) && S.choice.opts[1].v === null, 'rev 7: Healing Sting with only a Rival' + "'" + 's Pet wiped out asks (heal Poppy, or none): it is not done unasked', S.choice);
			act(S, 'a', { t: 'choose', i: 0 });
			A(!S.choice && R.playerOf(S, 'b').extra.includes('b1') && !R.playerOf(S, 'b').wiped.length && S.log.some((e) => e.t === 'heal' && e.uid === 'b1'), 'answered: the Rival' + "'" + 's Poppy is healed, to her own painter' + "'" + 's Extra Pets');
		} else A(fired(S, 'Healing Sting') === 1 && !S.choice && R.playerOf(S, 'b').wiped.join() === 'b1', 'a rev 6 match: Healing Sting heals only its own painter' + "'" + 's Pets (the Rival' + "'" + 's stays wiped out, nothing is asked)');
	}
	// Super Lightning Strike: any painter, yourself too
	for (const rev of [7, 6]) {
		const S = mk(rev, ['Lightning Ball', 'Furball', 'Mia'], ['Narbubble', 'Seven Sisters', 'Cosmo']);
		for (const [u, c] of [['a1', 'G'], ['a2', 'P']]) { turnOf(S, 'a', [c]); paint(S, 'a', u, 0, c); }
		turnOf(S, 'b', ['G']); paint(S, 'b', 'b0', 0, 'G');
		turnOf(S, 'a', ['R']); paint(S, 'a', 'a0', kOf('Lightning Ball', 'B'), 'R');
		if (rev === 7) {
			act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === 'a') });
			A(S.choice && /1 of 2/.test(S.choice.prompt) && S.choice.opts.some((o) => o.v) && S.choice.opts.every((o) => !o.v || S.pets[o.v.uid].owner === 'a'), 'rev 7: Super Lightning Strike on myself: the colors come off my own Pets', S.choice && S.choice.opts.map((o) => o.label));
			act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'a1') });
			A(!S.pets.a1.slots[0].length && S.pets.b0.slots[0].length === 1, 'my Furball loses its green; the Rival' + "'" + 's Pet keeps its own');
		} else A(S.choice && /1 of 2/.test(S.choice.prompt) && S.choice.opts.every((o) => !o.v || S.pets[o.v.uid].owner === 'b'), 'a rev 6 match: Super Lightning Strike is still on the Rival, nobody is asked whose', S.choice && S.choice.prompt);
	}
	// Painto: any Pet in play
	for (const rev of [7, 6]) {
		const S = mk(rev, ['Crinkle', 'Mia', 'Cosmo'], ['Poppy', 'Palee', 'Furball']);
		turnOf(S, 'a', ['R', 'Y']); paint(S, 'a', 'a0', kOf('Crinkle', 'P') < 0 ? 0 : 1 - kOf('Crinkle', 'P'), 'R');
		if (!fired(S, 'Painto')) { turnOf(S, 'a', ['P', 'Y']); paint(S, 'a', 'a0', S.pets.a0.slots[0].length ? 1 : 0, 'P'); }
		if (rev === 7) {
			const i = S.choice ? S.choice.opts.findIndex((o) => o.v && o.v.uid === 'b0' && o.v.slot === 0) : -1;
			A(fired(S, 'Painto') === 1 && i >= 0, 'rev 7: Painto may paint a Rival' + "'" + 's Pet', S.choice && S.choice.prompt);
			act(S, 'a', { t: 'choose', i });
			A(S.pets.b0.slots[0].length === 1 && S.cards[S.pets.b0.slots[0][0]].c === 'Y' && S.pets.a0.f === 1, 'the Rival' + "'" + 's Poppy is painted yellow from my hand, then Crinkle transforms');
		} else A(fired(S, 'Painto') === 1 && S.choice && /of your Pets/.test(S.choice.prompt) && S.choice.opts.every((o) => !o.v || S.pets[o.v.uid].owner === 'a'), 'a rev 6 match: Painto paints only its own painter' + "'" + 's Pets', S.choice && S.choice.prompt);
	}
	// a color a POWER throws can be stopped by a Newspaper
	for (const rev of [7, 6]) {
		const S = mk(rev, ['Narbubble', 'Furball', 'Mia'], ['Palee', 'Poppy', 'Furball']);
		S.pets.a0.f = 1; S.pw.prev.a0 = 3; place(S, 'b0', 'P');
		turnOf(S, 'a', ['R', 'Y']); paint(S, 'a', 'a0', 1, 'R'); turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 0, 'Y'); turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B'); turnOf(S, 'a', ['G']); paint(S, 'a', 'a0', 0, 'G');
		const B = R.playerOf(S, 'b'), news = B.deck.find((c) => S.cards[c].c === 'N'); B.deck.splice(B.deck.indexOf(news), 1); B.hand.push(news);
		const on0 = S.pets.b0.slots[0].length + S.pets.b0.slots[1].length, scrap0 = R.playerOf(S, 'a').scrap.length;
		act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'b0') });
		if (rev === 7) {
			A(S.pending && S.pending.ask.join() === 'b' && R.toAct(S) === 'b' && !S.choice && S.phase === 'react' && S.log.some((e) => e.t === 'throw' && e.power) && S.pets.b0.slots[0].length + S.pets.b0.slots[1].length === on0, 'rev 7: Lightning Shield throws a color at Palee: the Rival holding a Newspaper is asked first, the power waits', { pending: S.pending, choice: S.choice });
			A(act(S, 'a', { t: 'pass' }) !== null && J(R.legal(S, 'b').map((a) => a.t)) === J(['let', 'paper']), 'until it is answered nothing else can be done; the Rival may let it land or play the Newspaper');
			A(act(S, 'b', { t: 'paper', card: news }) === null && !S.pending && S.pets.b0.slots[0].length + S.pets.b0.slots[1].length === on0 && R.playerOf(S, 'a').scrap.length === scrap0 + 1 && B.scrap.includes(news) && S.log.some((e) => e.t === 'paper'), 'the Newspaper stops it: the color is scrapped, Palee is not splatted');
			A(S.choice && /Lightning Shield: throw/.test(S.choice.prompt) && R.toAct(S) === 'a', 'and the power goes on: the next color is asked about');
			act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'b1') });
			A(!S.pending && S.pets.b1.slots[0].length + S.pets.b1.slots[1].length === 1, 'nobody holds a Newspaper now: the next throw lands at once');
		} else A(!S.pending && (S.pets.b0.slots[0].length + S.pets.b0.slots[1].length === on0 + 1 || R.whereIs(S, 'b0').zone === 'wiped') && B.hand.includes(news), 'a rev 6 match: a power' + "'" + 's throw cannot be answered with a Newspaper, it lands');
	}
	A(R.RP_RULES_REV >= 7 && mk(undefined, ['Beeza', 'Furball', 'Mia'], ['Palee', 'Poppy', 'Cosmo']).rev === R.RP_RULES_REV, 'a new match is played on the rules of today (rev 7 or later)');
}
// ---------- RULES REV 10: the second printing, first batch (the maker's cards, uploaded 2026-12-18): White Out, Good
// Morning / Bad Evening, Mushy / Fireball Mushy, Screblbebl, Umber / Omni. And the LAST ACT: a Quick power whose banner is a
// wipe-out blend goes off, then its Pet is wiped out.
{   // White Out (yellow + blue): Frost Breath (Quick, Sky), Max Blizzard (Quick, White: 2 whites, a wipe-out)
	const S = match(['White Out', 'Mia', 'Palee'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(S, 'a', ['W', 'W']); paint(S, 'a', 'a0', 0, 'W');
	A(fired(S, 'Frost Breath') === 1 && S.pw.muted.b === 'a' && R.view(S, 'a').pets.b0.powers.every((p) => !p.on), 'white + blue (Sky): Frost Breath, the only Rival\'s Pets lose their powers', S.pw.muted);
	paint2(S, 'a', 'a0', 1, 'W');
	const iP = S.log.findIndex((e) => e.t === 'power' && e.name === 'Max Blizzard'), iW = S.log.findIndex((e) => e.t === 'wipe' && e.uid === 'a0');
	A(iP >= 0 && iW > iP && S.pw.bliz && S.pw.bliz.a === 1 && R.playerOf(S, 'a').wiped.includes('a0'), 'white + white, a wipe-out: Max Blizzard goes off FIRST (a last act), then White Out is wiped out', { iP, iW });
	turnOf(S, 'b');   // (the Rival's Beeza, red + blue, is Purple: a Canvas color)
	const mv = R.legal(S, 'b').filter((x) => x.t === 'move');
	A(mv.length === 0 && /Max Blizzard/.test(act(S, 'b', { t: 'move', pet: 'b0' }) || ''), "the Rival's Pets can't move to the Canvas", mv);
	A(R.legal(R.fromView(R.view(S, 'b')), 'b').filter((x) => x.t === 'move').length === 0, '...read from the Rival\'s own view too (an online page)');
	S.cur = 1; S.used = {}; act(S, 'b', { t: 'pass' });
	A(R.curPlayer(S).seat === 'a' && !S.pw.bliz && !S.pw.muted.b, 'both last until White Out\'s painter\'s next turn');
}
{   // Good Morning (yellow + white, Buttermilk at once): Joy to the World (Constant), It's Getting Dark (Quick, Magenta) -> Bad
	// Evening (red + purple, Magenta): Bad Vibes (Constant), Midnight Mischief (If/Then)
	const S = R.newMatch({ seed: 'gm', seats: [{ name: 'Ann', pets: ['Good Morning', 'Mia', 'Palee'].map(id) }, { name: 'Bo', pets: ['Beeza', 'Poppy', 'Palee'].map(id) }], opts: { powers: true, whiteHeal: true } });
	A(pw(S, 'a0', 'joyToTheWorld').on, 'printed yellow + white: Joy to the World is on from the start');
	turnOf(S, 'b', ['Y']); paint(S, 'b', 'b2', 0, 'Y');   // (the Rival's Palee, orange + purple: yellow over her orange, yellow + purple are opposites)
	A(R.colorsOf(S, 'b2').join() === 'Y,P' && R.inPlay(S, 'b2') && !R.playerOf(S, 'b').wiped.includes('b2') && S.log.some((e) => e.t === 'saved' && e.uid === 'b2'), "Joy to the World: a Pet whose blend is a wipe-out (yellow + purple) is not wiped out, any painter's", R.colorsOf(S, 'b2'));
	turnOf(S, 'a', ['R', 'P']); paint(S, 'a', 'a0', 0, 'R'); paint2(S, 'a', 'a0', 1, 'P');
	let v = R.view(S, 'a').pets.a0;
	A(fired(S, "It's Getting Dark") === 1 && v.name === 'Bad Evening' && v.printed.join() === 'R,P' && v.powers.find((p) => p.key === 'badVibes').on, "red + purple (Magenta): It's Getting Dark, Good Morning transforms into Bad Evening; she is Magenta: Bad Vibes is on", v.name);
	wipeOut(S, 'b2');
	turnOf(S, 'b', ['W']);
	A(/Bad Vibes/.test(act(S, 'b', { t: 'heal', pet: 'b2', card: card(S, 'b', 'W') }) || '') && !R.legal(S, 'b').some((x) => x.t === 'heal'), "Bad Vibes: Pets can't be healed (the White Card heal is refused)");
	// Midnight Mischief: Bad Evening's throw splats a Rival's Pet; that Pet throws only at its own side from then on
	turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 0, 'W');   // (white over her red: Lavender; Mischief has no banner)
	place(S, 'b0', 'P'); S.pets.b0.slots[0].length = 0; S.pets.b0.slots[1].length = 0;
	A(act(S, 'a', { t: 'throw', from: 'a0', slot: 0, to: 'b0', toSlot: 0 }) === null && S.pw.mischief && S.pw.mischief.b0 === 1 && S.log.some((e) => e.t === 'mischief' && e.hit === 'b0'), 'Bad Evening splats the Rival\'s Beeza: Midnight Mischief marks her');
	turnOf(S, 'b', ['Y']); paint(S, 'b', 'b0', 1, 'Y');
	const at = (to) => act(R.clone(S), 'b', { t: 'throw', from: 'b0', slot: 1, to, toSlot: 0 });
	A(/Midnight Mischief/.test(at('a1') || '') && at('b1') === null && !R.legal(R.fromView(R.view(S, 'b')), 'b').some((x) => x.t === 'throw' && x.from === 'b0' && S.pets[x.to].owner === 'a'), 'for the rest of the game she throws only at her own painter\'s Pets (also as her page reads it)');
}
{   // Mushy (green + blue): Shrink and Hide (Quick, Lime), Heat Up (Quick, Saffron) -> Fireball Mushy (red + orange): Fireballs
	// (Quick, Scarlet: at once, printed so), Sticky Caramel (Constant, Saffron)
	const S = match(['Mushy', 'Beeza', 'Palee'], ['Poppy', 'Mia', 'Palee']);
	turnOf(S, 'a', ['Y']); const y = card(S, 'a', 'Y'); paint(S, 'a', 'a0', 1, 'Y');
	A(fired(S, 'Shrink and Hide') === 1 && S.pw.guard.a0 === 'a' && R.playerOf(S, 'a').hand.includes(y) && R.view(S, 'a').pets.a0.stacks.join() === '0,0', 'green + yellow (Lime): Shrink and Hide, Mushy can\'t be wiped out till her painter\'s next turn and her colors go back to the hand');
	turnOf(S, 'b', ['O']); place(S, 'b2', 'Y');   // (a Rival's Palee on the Canvas throws orange onto Mushy's blue: opposites)
	S.pets.b2.slots[0].push(card(S, 'b', 'O')); R.playerOf(S, 'b').hand.splice(R.playerOf(S, 'b').hand.indexOf(S.pets.b2.slots[0][0]), 1);
	act(S, 'b', { t: 'throw', from: 'b2', slot: 0, to: 'a0', toSlot: 1 });
	A(R.colorsOf(S, 'a0').join() === 'G,O' && !R.playerOf(S, 'a').wiped.includes('a0') || R.mix(...R.colorsOf(S, 'a0')).wipe === false, 'guarded: not wiped out', R.colorsOf(S, 'a0'));
	const T = match(['Mushy', 'Beeza', 'Palee'], ['Poppy', 'Mia', 'Palee']);
	turnOf(T, 'a', ['Y', 'O']); paint(T, 'a', 'a0', 0, 'Y'); paint2(T, 'a', 'a0', 1, 'O');
	let v = R.view(T, 'a').pets.a0;
	A(fired(T, 'Heat Up') === 1 && v.name === 'Fireball Mushy' && fired(T, 'Fireballs') === 1 && T.choice && /scrap pile/.test(T.choice.prompt), 'yellow + orange (Saffron): Heat Up, Fireball Mushy; printed red + orange (Scarlet), Fireballs goes off at once: which color from the scrap pile', T.choice && T.choice.prompt);
	const n0 = R.playerOf(T, 'a').scrap.length;
	act(T, 'a', { t: 'choose', i: 0 });
	A(T.choice && /throw the/.test(T.choice.prompt) && T.choice.opts.every((o) => !o.v || o.v.uid !== 'a0'), 'then at which other Pet');
	const tgt = T.choice.opts.findIndex((o) => o.v && S.pets[o.v.uid] && T.pets[o.v.uid].owner === 'b');
	act(T, 'a', { t: 'choose', i: tgt });
	A(R.playerOf(T, 'a').scrap.length === n0 - 1 && T.log.some((e) => e.t === 'throw' && e.power && e.uid === 'a0') && T.choice && /2 of 2/.test(T.choice.prompt), 'the color leaves the scrap pile and is thrown; then the second', T.choice && T.choice.prompt);
	act(T, 'a', { t: 'choose', i: T.choice.opts.length - 1 });   // (Stop)
	// Sticky Caramel: red + orange -> yellow + orange (Saffron): her painter's Pets stay on the Canvas
	turnOf(T, 'a', ['Y']); paint(T, 'a', 'a0', 0, 'Y');
	A(pw(T, 'a0', 'stickyCaramel').on, 'yellow over her red (Saffron): Sticky Caramel is on');
	place(T, 'a1', 'P');   // (Beeza, red + blue: Purple)
	turnOf(T, 'b', ['W']); place(T, 'b2', 'Y'); T.pets.b2.slots[0].push(card(T, 'b', 'W')); R.playerOf(T, 'b').hand.splice(R.playerOf(T, 'b').hand.indexOf(T.pets.b2.slots[0][0]), 1);
	act(T, 'b', { t: 'throw', from: 'b2', slot: 0, to: 'a1', toSlot: 1 });
	A(R.colorsOf(T, 'a1').join() === 'R,W' && T.canvas.P.includes('a1') && T.log.some((e) => e.t === 'stuck' && e.uid === 'a1'), 'a Pet of hers whose blend has no Canvas spot (Pink) stays on its spot: it can\'t be moved off', R.colorsOf(T, 'a1'));
}
{   // Screblbebl (blue + black): Super Blast (Quick, Maroon), Mind Blown (Quick, Blue)
	const S = match(['Screblbebl', 'Mia', 'Palee'], ['Poppy', 'Beeza', 'Palee']);
	turnOf(S, 'a', ['R', 'B']);
	const d0 = S.players.map((Q) => [Q.deck.length, Q.scrap.length]);
	paint(S, 'a', 'a0', 0, 'R');
	A(fired(S, 'Super Blast') === 1 && S.players.every((Q, i) => Q.deck.length === d0[i][0] - 2 && Q.scrap.length === d0[i][1] + 2), 'red over his blue (Maroon): Super Blast scraps 2 cards from each player\'s deck (his painter\'s too)', S.players.map((Q) => Q.deck.length));
	// Mind Blown: his painter's scrap pile is made to hold 1 blue (and any Newspapers): painted onto him, he stays Blue
	const A_ = R.playerOf(S, 'a');
	for (const c of A_.scrap.filter((x) => S.cards[x].c !== 'N')) { A_.scrap.splice(A_.scrap.indexOf(c), 1); A_.deck.unshift(c); }
	turnOf(S, 'a', ['B', 'B', 'B']);
	{ const b = card(S, 'a', 'B'); A_.hand.splice(A_.hand.indexOf(b), 1); A_.scrap.push(b); }
	paint(S, 'a', 'a0', 1, 'B');   // (blue over his black: red + blue, Purple)
	paint2(S, 'a', 'a0', 0, 'B');   // (blue over the red: blue + blue)
	A(fired(S, 'Mind Blown') === 1 && !A_.scrap.some((c) => S.cards[c].c !== 'N') && S.pets.a0.slots[0].length + S.pets.a0.slots[1].length === 4 && R.colorsOf(S, 'a0').join() === 'B,B', "blue + blue: Mind Blown paints him with the color in his painter's scrap pile (4 cards on him now), and he is still Blue", S.pets.a0.slots.map((s) => s.length));
}
{   // Umber (red + white): Sound Beam (Quick, Buttermilk), Full Potential (Quick, Yellow) -> Omni (yellow + white): Dimension Clash
	// (Constant, Buttermilk), Destruction (Quick, Grey: black + white, a wipe-out: a last act)
	const S = match(['Umber', 'Mia', 'Palee'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 0, 'Y');
	A(fired(S, 'Sound Beam') === 1 && S.pw.beam && S.pw.beam.a === 1, 'yellow over his red (Buttermilk): Sound Beam');
	turnOf(S, 'b', ['W']); paint(S, 'b', 'b0', 0, 'W');   // (the Rival's Beeza white + blue: Sky, Healing Sting)
	A(fired(S, 'Healing Sting') === 0 && S.log.some((e) => e.t === 'beamed' && e.name === 'Healing Sting' && e.by === 'a') && !S.pw.beam, "the next power a Rival's Pet sets off does not work (and the beam is spent)");
	turnOf(S, 'a', ['Y']); const h0 = R.playerOf(S, 'a').hand.length; paint(S, 'a', 'a0', 1, 'Y');
	let v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Full Potential') === 1 && v.name === 'Omni' && R.playerOf(S, 'a').hand.length === h0 && pw(S, 'a0', 'dimensionClash').on, 'yellow + yellow: Full Potential draws 1 and Umber is Omni (printed yellow + white: Dimension Clash on)', R.playerOf(S, 'a').hand.length - h0);
	// Dimension Clash: from a Palette, only at other players' Palettes
	turnOf(S, 'b', ['R']); paint(S, 'b', 'b1', 0, 'R'); place(S, 'a1', 'Y');   // (Mia on the Canvas)
	const th = (to) => act(R.clone(S), 'b', { t: 'throw', from: 'b1', slot: 0, to, toSlot: 0 });
	A(/Dimension Clash/.test(th('a1') || '') && /Dimension Clash/.test(th('b0') || '') && th('a2') === null, "Dimension Clash: from her Palette the Rival's Poppy can't throw at the Canvas or her own Palette, only at another player's Palette");
	// Destruction, a last act
	place(S, 'b0', 'G'); place(S, 'b2', 'O');
	turnOf(S, 'a', ['K']); paint(S, 'a', 'a0', 0, 'K');
	const iD = S.log.findIndex((e) => e.t === 'destruction'), iO = S.log.findIndex((e) => e.t === 'wipe' && e.uid === 'a0');
	A(fired(S, 'Destruction') === 1 && iD >= 0 && iO > iD && ['b0', 'b2', 'a1'].every((u) => R.whereIs(S, u).zone === 'wiped') && WHEEL_EMPTY(S), 'black over his yellow (Grey, a wipe-out): Destruction wipes out every Pet on the Canvas, THEN Omni is wiped out', { iD, iO });
}
/** A second paint in the same turn (the turn's Paint is used again, for the test). */
function paint2(S, s, uid, slot, col) { S.used = {}; return paint(S, s, uid, slot, col); }
function WHEEL_EMPTY(S) { return R.WHEEL.every((c) => !S.canvas[c].length); }
{   // a rev 9 match plays as it did: no last act (a power with a wipe-out banner is not reached), Joy to the World unknown
	const S = match(['Beeza', 'Mia', 'Palee'], ['Poppy', 'Mia', 'Palee']);
	A(S.rev === R.RP_RULES_REV && S.rev >= 10, 'a new match is on the current rules rev (10 or later)');
	const old = R.newMatch({ seed: 'old9', rev: 9, seats: [{ name: 'Ann', pets: ['Beeza', 'Mia', 'Palee'].map(id) }, { name: 'Bo', pets: ['Poppy', 'Mia', 'Palee'].map(id) }], opts: { powers: true } });
	turnOf(old, 'a', ['K']); paint(old, 'a', 'a1', 0, 'K');   // (Mia yellow + white: black on her yellow, black + white: a wipe-out)
	A(old.rev === 9 && R.playerOf(old, 'a').wiped.includes('a1'), 'a rev 9 match: a wipe-out blend wipes the Pet out at once, as before');
}
// ---------- RULES REV 11: the second printing, batch 2: Mush-Kit / Mush-Cat, Snaboom, Sword of Ragnorok, Raiyofo, Firebright.
// The owner's calls: warm = red, orange, yellow; cool = green, blue, purple; a taken color goes into the taker's hand.
const dress = (S, uid, slot, col) => { const P = R.playerOf(S, S.pets[uid].owner), k = P.deck.findIndex((x) => S.cards[x].c === col); S.pets[uid].slots[slot].push(P.deck.splice(k, 1)[0]); };
const pick = (S, s, test) => { const i = S.choice.opts.findIndex(test); if (i < 0) throw new Error('no such option in ' + S.choice.prompt); return act(S, s, { t: 'choose', i }); };
{   // Mush-Kit (green + blue): Poison Bite (Quick, Slate), Glow (Quick, Green) -> Mush-Cat (blue + black): Poison Claw (Quick,
	// Eggplant), Healing (Quick, Sky)
	const S = match(['Mush-Kit', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	dress(S, 'b1', 0, 'O');   // (the Rival's Poppy: an orange on her red)
	turnOf(S, 'a', ['P']); paint(S, 'a', 'a0', 1, 'P');
	A(fired(S, 'Poison Bite') === 1 && S.choice && /take 1 color/.test(S.choice.prompt), 'green + purple (Slate): Poison Bite asks which painted Pet');
	const o = S.pets.b1.slots[0][0];
	pick(S, 'a', (x) => x.v && x.v.uid === 'b1');
	A(R.playerOf(S, 'a').hand.includes(o) && S.cards[o].owner === 'a' && !S.pets.b1.slots[0].length && S.log.some((e) => e.t === 'take' && e.uid === 'b1'), "the orange is taken off the Rival's Poppy into her painter's hand, hers now");
	const T = match(['Mush-Kit', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(T, 'a', ['Y']); paint(T, 'a', 'a0', 0, 'Y');
	const va = R.view(T, 'a'), vb = R.view(T, 'b'), vn = R.view(T, null);
	A(fired(T, 'Glow') === 1 && va.players.find((p) => p.seat === 'b').shown && !vb.players.find((p) => p.seat === 'a').shown && !vn.players.find((p) => p.seat === 'b').shown && va.pets.a0.name === 'Mush-Cat', "yellow + blue (Green): Glow, her painter sees the Rival's hand (nobody else does), and Mush-Kit is Mush-Cat");
	T.cur = 0; T.used = {}; act(T, 'a', { t: 'pass' });
	A(!R.view(T, 'a').players.find((p) => p.seat === 'b').shown, 'the look lasts that turn only');
	// Poison Claw: 3 painted Pets lose a color each, then are wiped out
	dress(T, 'b0', 0, 'R'); dress(T, 'b1', 0, 'R'); dress(T, 'b2', 0, 'O');
	turnOf(T, 'a', ['P']); const h0 = R.playerOf(T, 'a').hand.length; paint(T, 'a', 'a0', 0, 'P');
	A(fired(T, 'Poison Claw') === 1 && /1 of 3/.test(T.choice.prompt), 'purple + black (Eggplant): Poison Claw');
	for (const u of ['b0', 'b1', 'b2']) pick(T, 'a', (x) => x.v && x.v.uid === u);
	A(['b0', 'b1', 'b2'].every((u) => R.whereIs(T, u).zone === 'wiped') && R.playerOf(T, 'a').hand.length === h0 - 1 + 3, '3 colors taken into her hand, then those 3 Pets are wiped out');
	const H = match(['Mush-Kit', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	H.pets.a0.f = 1; wipeOut(H, 'a1');
	turnOf(H, 'a', ['W']); paint(H, 'a', 'a0', 1, 'W');
	A(fired(H, 'Healing') === 1 && R.playerOf(H, 'a').extra.includes('a1'), 'blue + white (Sky): Healing heals all of her painter\'s wiped-out Pets');
}
{   // Egg Shell: Chicky Buttermilk on her Palette; Snaboom's Kaboom! wipes out the Pets on it (a wipe that leaves her colors be)
	const S = match(['Snaboom', 'Mia', 'Seven Sisters'], ['Chicky', 'Poppy', 'Palee'], true, 'pw', 17);   // (rules 17: Chicky would go off at the start)
	dress(S, 'b0', 0, 'Y');
	A(pw(S, 'b0', 'eggShell').on, 'set up: Chicky yellow + white (Buttermilk) on her Palette: Egg Shell is on');
	turnOf(S, 'a', ['K', 'K']); paint(S, 'a', 'a0', 0, 'K'); paint2(S, 'a', 'a0', 1, 'K');
	A(fired(S, 'Kaboom!') === 1 && R.whereIs(S, 'b0').zone === 'palette' && ['b1', 'b2'].every((u) => R.whereIs(S, u).zone === 'wiped'), 'Kaboom! wipes out her Palette: Chicky (Egg Shell) is not wiped out, the others are', R.whereIs(S, 'b0'));
	const U = match(['Snaboom', 'Mia', 'Seven Sisters'], ['Chicky', 'Poppy', 'Palee'], true, 'pw', 17);   // (rules 17)
	turnOf(U, 'a', ['K', 'K']); paint(U, 'a', 'a0', 0, 'K'); paint2(U, 'a', 'a0', 1, 'K');
	A(R.whereIs(U, 'b0').zone === 'wiped', 'Chicky Sky (Egg Shell off): she is wiped out like the rest');
}
{   // Snaboom (red + yellow): Steal (Quick, Magenta), Kaboom! (Quick, Black: 2 blacks, a wipe-out: a last act)
	const S = match(['Snaboom', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	dress(S, 'b0', 0, 'R'); dress(S, 'b1', 1, 'G'); dress(S, 'a2', 0, 'O');
	const [r, g, oo] = [S.pets.b0.slots[0][0], S.pets.b1.slots[1][0], S.pets.a2.slots[0][0]];
	turnOf(S, 'a', ['P']); paint(S, 'a', 'a0', 1, 'P');
	const H = R.playerOf(S, 'a').hand;
	A(fired(S, 'Steal') === 1 && H.includes(r) && H.includes(oo) && !H.includes(g) && S.pets.b1.slots[1].includes(g), 'red + purple (Magenta): Steal takes the warm colors off every painted Pet (the red, and his own side\'s orange), not the green');
	const T = match(['Snaboom', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(T, 'a', ['K', 'K']); paint(T, 'a', 'a0', 0, 'K'); paint2(T, 'a', 'a0', 1, 'K');
	const iK = T.log.findIndex((e) => e.t === 'kaboom'), iS = T.log.findIndex((e) => e.t === 'wipe' && e.uid === 'a0');
	A(fired(T, 'Kaboom!') === 1 && iK >= 0 && iS > iK && ['b0', 'b1', 'b2'].every((u) => R.whereIs(T, u).zone === 'wiped'), "black + black (a wipe-out): Kaboom! wipes out every Pet on the only Rival's Palette, then Snaboom is wiped out");
}
{   // Sword of Ragnorok (red + black): Spike Wave (Quick, Red), Lava Explosion (Quick, Orange: 2 oranges)
	const S = match(['Sword of Ragnorok', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	dress(S, 'b0', 0, 'O'); dress(S, 'b1', 0, 'O'); dress(S, 'b2', 0, 'Y');
	turnOf(S, 'a', ['R']); paint(S, 'a', 'a0', 1, 'R');
	A(fired(S, 'Spike Wave') === 1 && /1 of up to 3/.test(S.choice.prompt), 'red + red: Spike Wave');
	pick(S, 'a', (x) => x.v && x.v.uid === 'b0'); pick(S, 'a', (x) => x.v && x.v.uid === 'b1');
	A(/3 of up to 3/.test(S.choice.prompt) && !S.choice.opts.some((x) => x.v && ['b0', 'b1'].includes(x.v.uid)), 'up to 3 DIFFERENT Pets');
	act(S, 'a', { t: 'choose', i: S.choice.opts.length - 1 });
	A(!S.pets.b0.slots[0].length && !S.pets.b1.slots[0].length && S.pets.b2.slots[0].length === 1 && !S.choice, '2 colors scrapped; "No more" stops it');
	const T = match(['Sword of Ragnorok', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	for (const s of ['a', 'b']) { const P = R.playerOf(T, s), k = P.deck.findIndex((x) => T.cards[x].c === 'Y'); P.scrap.push(P.deck.splice(k, 1)[0]); }
	turnOf(T, 'a', ['O', 'O']); paint(T, 'a', 'a0', 0, 'O'); paint2(T, 'a', 'a0', 1, 'O');
	A(fired(T, 'Lava Explosion') === 1 && new RegExp(R.playerOf(T, 'a').name + "'s scrap pile").test(T.choice.prompt), 'orange + orange: Lava Explosion, starting with its painter\'s own scrap pile');
	for (let n = 0; n < 2; n++) { pick(T, 'a', (x) => !!x.v); pick(T, 'a', (x) => x.v && T.pets[x.v.uid].owner === 'b'); }
	A(T.log.filter((e) => e.t === 'throw' && e.power && e.uid === 'a0').length === 2 && !T.choice && T.players.every((Q) => !Q.scrap.some((c) => T.cards[c].c === 'Y')), '1 card from each painter\'s scrap pile, each thrown');
}
{   // Raiyofo (red + orange): Fire Hop (Quick, Red), Lava Flow (If/Then)
	const S = match(['Raiyofo', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(S, 'a', ['R', 'G']); const g = card(S, 'a', 'G'); paint(S, 'a', 'a0', 1, 'R');
	A(fired(S, 'Fire Hop') === 1 && S.canvas.R.includes('a0') && !S.used.move && S.choice && /scrap which color/.test(S.choice.prompt), 'red + red: Fire Hop moves Raiyofo to the red spot (not the turn\'s Move), then asks which color to scrap from the hand');
	pick(S, 'a', (x) => x.v === g);
	A(R.playerOf(S, 'a').scrap.includes(g) && !R.playerOf(S, 'a').hand.includes(g), 'the green is scrapped from her hand');
	turnOf(S, 'b', ['Y']); paint(S, 'b', 'b1', 0, 'Y');   // (the Rival's Poppy: yellow over red, on her Palette)
	const before = R.colorsOf(S, 'a0').join();
	act(S, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a0', toSlot: 0 });
	A(R.colorsOf(S, 'a0').join() === before && S.log.some((e) => e.t === 'lavaflow' && e.uid === 'a0'), 'alone on the Canvas: Lava Flow scraps the color thrown at her');
	place(S, 'b0', 'P'); turnOf(S, 'b', ['Y']); paint(S, 'b', 'b1', 0, 'Y');
	act(S, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a0', toSlot: 0 });
	A(R.colorsOf(S, 'a0').join() === 'Y,R' && S.canvas.O.includes('a0'), 'with another Pet on the Canvas the color lands (yellow + red, Orange: she moves to the orange spot)', R.colorsOf(S, 'a0'));
}
{   // Firebright (orange + yellow): Lightning Blast (Quick, Olive), Fire Light (Quick, Green)
	const S = match(['Firebright', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	place(S, 'b0', 'P');
	turnOf(S, 'a', ['G']); const P = R.playerOf(S, 'a');
	{ const k = P.deck.findIndex((x) => S.cards[x].c === 'R'); P.deck.push(P.deck.splice(k, 1)[0]); }
	const top = P.deck[P.deck.length - 1], h0 = P.hand.length;
	paint(S, 'a', 'a0', 1, 'G');
	A(fired(S, 'Lightning Blast') === 1 && S.log.some((e) => e.t === 'show' && e.c === 'R') && S.choice && /throw the red/.test(S.choice.prompt), 'orange + green (Olive): Lightning Blast draws 1 and shows it: red, a warm color, may be thrown');
	pick(S, 'a', (x) => x.v && x.v.uid === 'b0');
	A(S.log.some((e) => e.t === 'throw' && e.power && e.c === 'R') && !P.hand.includes(top) && P.hand.length === h0, "thrown at the Rival's Beeza, then 1 more card drawn (the hand: the green painted, the red drawn and thrown, 1 drawn)", P.hand.length - h0);
	const T = match(['Firebright', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(T, 'b', ['G', 'R', 'B']);
	turnOf(T, 'a', ['B']); paint(T, 'a', 'a0', 0, 'B');
	const Bh = R.playerOf(T, 'b').hand.map((c) => T.cards[c].c);
	A(fired(T, 'Fire Light') === 1 && T.log.some((e) => e.t === 'handshow' && e.seat === 'b') && Bh.join() === 'R' && R.playerOf(T, 'b').scrap.filter((c) => ['G', 'B'].includes(T.cards[c].c)).length === 2, "blue + yellow (Green): Fire Light shows the Rival's hand and scraps its cool colors (green, blue); the red stays", Bh);
}
// ---------- RULES REV 12: the second printing, batch 3: Fuzzybear / Dark Fuzzybear, Macey, Mimifly, Otis / Skratch
{   // Fuzzybear (orange + purple): Chill (Quick, Lavender), Dark Flash (Quick, Maroon) -> Dark Fuzzybear (red + black): Death
	// Stare (If/Then), Creepy Tea Fireworks (Quick, Purple: red + blue)
	const S = match(['Fuzzybear', 'Mia', 'Seven Sisters'], ['Good Morning', 'Poppy', 'Beeza']);
	A(pw(S, 'b0', 'joyToTheWorld').on, "the Rival's Good Morning: Joy to the World is on");
	turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 0, 'W');
	A(fired(S, 'Chill') === 1 && !pw(S, 'b0', 'joyToTheWorld').on && R.view(S, 'b').pw.chill, 'white + purple (Lavender): Chill, every other Pet has no powers (shown in the view)');
	S.cur = 0; S.used = {}; act(S, 'a', { t: 'pass' }); S.cur = 1; S.used = {}; act(S, 'b', { t: 'pass' });
	A(R.curPlayer(S).seat === 'a' && !S.pw.chill && pw(S, 'b0', 'joyToTheWorld').on, "until her painter's next turn");
	turnOf(S, 'a', ['R', 'K']); paint(S, 'a', 'a0', 0, 'R'); paint2(S, 'a', 'a0', 1, 'K');
	let v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Dark Flash') === 1 && v.name === 'Dark Fuzzybear' && v.printed.join() === 'R,K', 'red + black (Maroon): Dark Flash, Dark Fuzzybear');
	// Death Stare: she did not move this turn: at its end, wipe out 1 Pet (a Rival team without Good Morning, whose Joy to the
	// World would save it)
	const D = match(['Fuzzybear', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	D.pets.a0.f = 1; D.pw.prev.a0 = 0;
	turnOf(D, 'a', ['K']); paint(D, 'a', 'a1', 1, 'K');   // (a turn's action, so the powers are looked at)
	act(D, 'a', { t: 'pass' });
	A(fired(D, 'Death Stare') === 1 && D.choice && /wipe out which/.test(D.choice.prompt) && R.curPlayer(D).seat === 'a', "she didn't move this turn: at the end of it, Death Stare asks which Pet to wipe out (the turn waits)");
	pick(D, 'a', (x) => x.v === 'b1');
	A(R.whereIs(D, 'b1').zone === 'wiped' && R.curPlayer(D).seat === 'b', "the Rival's Poppy is wiped out, then the turn passes");
	const M = match(['Fuzzybear', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	M.pets.a0.f = 1; M.pw.prev.a0 = 0;
	turnOf(M, 'a', ['K']); paint(M, 'a', 'a1', 1, 'K');
	M.used.moved = ['a0']; act(M, 'a', { t: 'pass' });
	A(fired(M, 'Death Stare') === 0, 'one that moved this turn stares at nobody');
	// Creepy Tea Fireworks: blue over her black, red + blue
	const T = match(['Fuzzybear', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	T.pets.a0.f = 1; T.pw.prev.a0 = 0;
	{ const B = R.playerOf(T, 'b'), k = B.deck.findIndex((x) => T.cards[x].c === 'G'); B.deck.push(B.deck.splice(k, 1)[0]); }
	turnOf(T, 'a', ['B']); paint(T, 'a', 'a0', 1, 'B');
	A(fired(T, 'Creepy Tea Fireworks') === 1 && T.log.some((e) => e.t === 'show' && e.seat === 'b' && e.c === 'G') && J(T.pw.curse) === J({ b: ['G'] }), 'red + blue (Purple): Creepy Tea Fireworks, the Rival draws and shows a green');
	turnOf(T, 'b', ['G']);
	A(/rest of the game/.test(paint(T, 'b', 'b0', 0, 'G') || '') && !R.legal(R.fromView(R.view(T, 'b')), 'b').some((x) => x.t === 'paint' && T.cards[x.card] && T.cards[x.card].c === 'G'), "she can't paint with green for the rest of the game (also as her page reads it)");
}
{   // Macey (orange + purple): Lightning (Quick, Hazel), Fake-Out (If/Then)
	const S = match(['Macey', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	dress(S, 'b0', 0, 'O'); dress(S, 'b2', 1, 'B');
	turnOf(S, 'a', ['K', 'Y']); paint(S, 'a', 'a0', 1, 'K'); paint2(S, 'a', 'a0', 0, 'Y');
	A(fired(S, 'Lightning') === 1 && S.choice, 'yellow + black (Hazel): Lightning asks which Pet to wipe out');
	pick(S, 'a', (x) => x.v === 'b1');
	A(R.whereIs(S, 'b1').zone === 'wiped' && !S.pets.b0.slots[0].length && !S.pets.b2.slots[1].length && R.view(S, 'a').pets.a0.stacks.join() === '0,0', "the Rival's Poppy (the middle of her Palette) is wiped out, the colors on the Pets beside her are scrapped, and Macey's own too");
	const F = match(['Macey', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(F, 'a', ['Y']); paint(F, 'a', 'a0', 0, 'Y');   // (yellow + purple: opposites)
	A(R.inPlay(F, 'a0') && R.colorsOf(F, 'a0').join() === 'O,P' && F.log.some((e) => e.t === 'fakeout' && e.uid === 'a0') && !R.playerOf(F, 'a').wiped.includes('a0'), 'painted into opposites: Fake-Out scraps the yellow and she is not wiped out');
}
{   // Mimifly (orange + yellow): Small but Mighty (If/Then), Camouflage (Quick, Olive)
	const S = match(['Mimifly', 'Mia', 'Seven Sisters'], ['Cosmo', 'Poppy', 'Palee']);
	place(S, 'a0', 'O');
	S.pets.b0.f = 1; S.pw.prev.b0 = 0;   // (the Rival's Cosmo is Baaz, red + blue: Throw Hands goes off when the powers are looked at)
	turnOf(S, 'b', ['B']); paint(S, 'b', 'b1', 1, 'B');
	A(fired(S, 'Throw Hands') === 1 && S.choice, "the Rival's Baaz: Throw Hands");
	pick(S, 'b', (x) => x.v === 'a0');
	A(R.whereIs(S, 'a0').zone === 'palette' && R.whereIs(S, 'b0').zone === 'wiped' && S.log.some((e) => e.t === 'mighty' && e.uid === 'a0' && e.hit === 'b0'), "Baaz moves Mimifly off the Canvas: Small but Mighty, Baaz is wiped out");
	const C = match(['Mimifly', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	place(C, 'b0', 'P');
	turnOf(C, 'a', ['G']); const d0 = R.playerOf(C, 'a').deck.length; paint(C, 'a', 'a0', 1, 'G');
	A(fired(C, 'Camouflage') === 1 && C.choice && C.choice.opts.some((o) => o.v === 'b0'), 'orange + green (Olive): Camouflage, which Pet on the Canvas');
	pick(C, 'a', (x) => x.v === 'b0');
	A(R.colorsOf(C, 'a0').join() === 'R,B' && R.playerOf(C, 'a').deck.length === d0 - 2, "the Rival's Beeza is red + blue: a red and a blue from her painter's deck, and Mimifly is red + blue", R.colorsOf(C, 'a0'));
}
{   // Otis (orange + black): Crystal Chaos (Quick, Peach), Erase (Quick, Pink) -> Skratch (red + black): Void Claws, War-Forged Heart
	const S = match(['Otis', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	wipeOut(S, 'a1');
	turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 1, 'W');
	A(fired(S, 'Crystal Chaos') === 1 && /heal which/.test(S.choice.prompt), 'orange + white (Peach): Crystal Chaos, heal which wiped-out Pet');
	pick(S, 'a', (x) => x.v === 'a1');
	A(R.playerOf(S, 'a').extra.includes('a1') && /wipe out which/.test(S.choice.prompt), 'his own Mia is healed, so: wipe out which Pet');
	pick(S, 'a', (x) => x.v === 'b1');
	A(R.whereIs(S, 'b1').zone === 'wiped' && R.colorsOf(S, 'a0').join() === 'O,K' && !S.choice, 'the Rival\'s Poppy is wiped out, then the white is scrapped from Otis (he is orange + black again)');
	const N = match(['Otis', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(N, 'a', ['W']); paint(N, 'a', 'a0', 1, 'W');
	A(fired(N, 'Crystal Chaos') === 1 && !N.choice && R.colorsOf(N, 'a0').join() === 'O,W', 'no wiped-out Pet anywhere: Crystal Chaos does nothing (nothing healed, so nothing more)');
	const E = match(['Otis', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	{ const P = R.playerOf(E, 'a'); for (let i = 0; i < 3; i++) P.scrap.push(P.deck.pop()); }
	turnOf(E, 'a', ['R', 'W']); const d0 = R.playerOf(E, 'a').deck.length; paint(E, 'a', 'a0', 0, 'R'); paint2(E, 'a', 'a0', 1, 'W');
	let v = R.view(E, 'a').pets.a0;
	A(fired(E, 'Erase') === 1 && v.name === 'Skratch' && R.playerOf(E, 'a').scrap.length === 2 && R.playerOf(E, 'a').deck.length === d0 + 3, 'red + white (Pink): Erase shuffles the scrap pile into the deck, then Otis is Skratch (the 2 colors on him are scrapped as he transforms)', [R.playerOf(E, 'a').scrap.length, R.playerOf(E, 'a').deck.length - d0]);
	// Void Claws, War-Forged Heart
	place(E, 'b2', 'O'); turnOf(E, 'b', ['O']); paint(E, 'b', 'b2', 1, 'O');   // (the Rival's Palee: orange over her purple, 2 oranges: she stays on the orange spot)
	const h0 = R.playerOf(E, 'a').hand.length;
	act(E, 'b', { t: 'throw', from: 'b2', slot: 1, to: 'a0', toSlot: 0 });
	A(R.whereIs(E, 'b2').zone === 'wiped' && E.log.some((e) => e.t === 'voidclaws' && e.hit === 'b2') && R.playerOf(E, 'a').hand.length === h0 + 2 && E.log.some((e) => e.t === 'warheart'), "the Rival's Palee splats Skratch: Void Claws wipes her out, and War-Forged Heart draws his painter 2 cards");
}
// ---------- RULES REV 13: the second printing, batch 4: Pom-Pow / Lighter, Roller / Roller VStar, Crimson Knight, The Scammer
{   // Pom-Pow (green + black): Planet Watcher (If/Then, Turquoise), Stellar Caster (Quick, Hazel) -> Lighter (yellow + black):
	// Lightning Strike (Quick, Buttermilk), Cosmic Spell (Quick, Green: yellow + blue)
	const S = match(['Pom-Pow', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 1, 'B');
	A(pw(S, 'a0', 'planetWatcher').on, 'green + blue (Turquoise): Planet Watcher is on');
	turnOf(S, 'b'); const h0 = R.playerOf(S, 'a').hand.length;
	act(S, 'b', { t: 'move', pet: 'b0' });
	A(R.playerOf(S, 'a').hand.length === h0 + 1 && S.log.some((e) => e.t === 'watch' && e.uid === 'a0'), "the Rival's Beeza moves to the Canvas: her painter draws 1");
	{ const P = R.playerOf(S, 'a'); for (let i = 0; i < 2; i++) P.scrap.push(P.deck.pop()); }
	turnOf(S, 'a', ['K', 'Y']); paint(S, 'a', 'a0', 1, 'K'); paint2(S, 'a', 'a0', 0, 'Y');   // (black over the blue, then yellow over her green)
	A(fired(S, 'Stellar Caster') === 1 && R.view(S, 'a').pets.a0.name === 'Lighter' && R.playerOf(S, 'a').scrap.length === 3, 'yellow + black (Hazel): Stellar Caster shuffles the scrap pile in, then Pom-Pow is Lighter (the 3 colors on her, blue and black on one swatch, yellow on the other, scrapped as she transforms)', R.playerOf(S, 'a').scrap.length);
	place(S, 'b1', 'R');
	turnOf(S, 'a', ['W']); const h1 = R.playerOf(S, 'a').hand.length; paint(S, 'a', 'a0', 1, 'W');
	A(fired(S, 'Lightning Strike') === 1 && !R.WHEEL.some((c) => S.canvas[c].length) && R.playerOf(S, 'a').hand.length === h1 - 1, "yellow + white (Buttermilk): Lighter's Lightning Strike moves every Pet off the Canvas (and nobody draws for it: Lighter has no Planet Watcher)");
	const C = match(['Pom-Pow', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	C.pets.a0.f = 1; C.pw.prev.a0 = 0;
	turnOf(C, 'a', ['B']); const h2 = R.playerOf(C, 'a').hand.length; paint(C, 'a', 'a0', 1, 'B');
	const got = R.playerOf(C, 'a').hand.map((c) => C.cards[c].c);
	A(fired(C, 'Cosmic Spell') === 1 && R.playerOf(C, 'a').hand.length === h2 - 1 + 3 && ['R', 'Y', 'B'].every((c) => got.includes(c)), 'yellow + blue (Green): Cosmic Spell puts a red, a yellow and a blue from the deck into the hand', got);
}
{   // Roller (green + blue): Paint Splash (Quick, Olive), Splash-Eye (Quick, Midnight) -> Roller VStar (red + black): Fire Breath
	// (Quick, Maroon: at once, printed so), Lava Paint (If/Then)
	const S = match(['Roller', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(S, 'a', ['O', 'W']); const h0 = R.playerOf(S, 'a').hand.length; paint(S, 'a', 'a0', 1, 'O');
	A(fired(S, 'Paint Splash') === 1 && S.choice && S.choice.opts.some((o) => o.v && S.pets[o.v.uid].owner === 'b'), 'green + orange (Olive): Paint Splash, any Pet in play');
	pick(S, 'a', (x) => x.v && x.v.uid === 'b1' && S.cards[x.v.card].c === 'W');
	A(S.pets.b1.slots.flat().some((c) => S.cards[c].c === 'W') && R.playerOf(S, 'a').hand.length === h0 - 1 - 1 + 1, "white painted on the Rival's Poppy: a Rival's Pet, so 1 card drawn");
	turnOf(S, 'b', ['R', 'B']);
	turnOf(S, 'a', ['B', 'K']); paint(S, 'a', 'a0', 1, 'B'); paint2(S, 'a', 'a0', 0, 'K');   // (blue over the orange, then black over her green)
	const v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Splash-Eye') === 1 && v.name === 'Roller VStar' && fired(S, 'Fire Breath') === 1 && R.playerOf(S, 'b').hand.length === 0, 'black + blue (Midnight): Splash-Eye, Roller VStar; printed red + black (Maroon), Fire Breath scraps the only Rival\'s whole hand');
	turnOf(S, 'b', ['R']); paint(S, 'b', 'b2', 0, 'R');
	A(R.whereIs(S, 'b2').zone === 'wiped' && S.log.some((e) => e.t === 'lavapaint' && e.uid === 'b2'), 'Lava Paint: a Pet painted with red (the Rival paints her own Palee) is wiped out');
}
{   // Crimson Knight (red + black): None Shall Pass (If/Then, Orange: red + yellow), Endless Watch (Constant)
	const S = match(['Crimson Knight', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	A(R.view(S, null).players.find((p) => p.seat === 'b').shown && !R.view(S, null).players.find((p) => p.seat === 'a').shown, "Endless Watch: the Rival plays with her hand revealed (to everyone); his own is not");
	turnOf(S, 'a', ['Y']); paint(S, 'a', 'a0', 1, 'Y');
	A(pw(S, 'a0', 'noneShallPass').on, 'red + yellow (Orange): None Shall Pass is on');
	place(S, 'b2', 'O'); turnOf(S, 'b', ['O']); paint(S, 'b', 'b2', 1, 'O');
	const before = R.colorsOf(S, 'a1').join();
	act(S, 'b', { t: 'throw', from: 'b2', slot: 1, to: 'a1', toSlot: 0 });
	A(R.colorsOf(S, 'a1').join() === before && R.whereIs(S, 'b2').zone === 'wiped' && S.log.some((e) => e.t === 'nonepass' && e.hit === 'b2'), "the Rival's Palee throws at a Pet on his Palette: the color is scrapped and Palee is wiped out");
}
{   // The Scammer (black + white): Blox Fruits Rolex (If/Then): wiped out, he swaps with a Rival's Extra Pet
	const S = R.newMatch({ seed: 'scam', seats: [{ name: 'Ann', pets: ['The Scammer', 'Mia', 'Seven Sisters'].map(id) }, { name: 'Bo', pets: ['Beeza', 'Poppy', 'Palee', 'Furball'].map(id) }], opts: { powers: true } });
	turnOf(S, 'a', ['K']); paint(S, 'a', 'a0', 1, 'K');   // (black + black: a wipe-out)
	// (rules rev 14, the maker: "the rival's extra pet moves to the player's in-play position, and the scammer moves to the
	// rival's extra pets position")
	const wb = R.whereIs(S, 'b3');
	A(fired(S, 'Blox Fruits Rolex') === 1 && S.pets.a0.owner === 'b' && R.playerOf(S, 'b').extra.includes('a0') && S.pets.b3.owner === 'a' && wb.zone === 'palette' && wb.spot === 0 && R.inPlay(S, 'b3') && R.playerOf(S, 'a').palette[0].includes('b3') && !R.playerOf(S, 'a').extra.includes('b3') && !R.playerOf(S, 'a').wiped.includes('a0'), "black + black, a wipe-out: it is a trade, the Rival's Furball takes The Scammer's place in play (his Palette spot) for his painter, and he goes to the Rival's Extra Pets", { a0: S.pets.a0.owner, b3: wb });
	turnOf(S, 'a', ['R']);
	A(R.legal(S, 'a').some((x) => x.t === 'paint' && x.pet === 'b3') && S.log.some((e) => e.t === 'scammed' && e.into === 'palette'), 'his painter plays the Furball from that spot (paints it on his turn)');
	const O = R.newMatch({ seed: 'scam', rev: 13, seats: [{ name: 'Ann', pets: ['The Scammer', 'Mia', 'Seven Sisters'].map(id) }, { name: 'Bo', pets: ['Beeza', 'Poppy', 'Palee', 'Furball'].map(id) }], opts: { powers: true } });
	turnOf(O, 'a', ['K']); paint(O, 'a', 'a0', 1, 'K');
	A(O.rev === 13 && R.playerOf(O, 'a').extra.includes('b3') && !R.inPlay(O, 'b3'), 'a match begun on rev 13 keeps the trade it was played with (the Furball among his Extra Pets)');
	const T = match(['The Scammer', 'Mia', 'Seven Sisters'], ['Beeza', 'Poppy', 'Palee']);
	turnOf(T, 'a', ['K']); paint(T, 'a', 'a0', 1, 'K');
	A(R.playerOf(T, 'a').wiped.includes('a0') && fired(T, 'Blox Fruits Rolex') === 0, 'no Rival has an Extra Pet: the power does nothing, he is wiped out');
}
{   // the computer plays matches with the new Pets
	const five = ['White Out', 'Good Morning', 'Mushy', 'Screblbebl', 'Umber', 'Mush-Kit', 'Snaboom', 'Sword of Ragnorok', 'Raiyofo', 'Firebright', 'Fuzzybear', 'Macey', 'Mimifly', 'Otis', 'Pom-Pow', 'Roller', 'Crimson Knight', 'The Scammer'].map(id);
	let ended = 0, same = true, seen = new Set();
	for (let g = 0; g < 12; g++) {
		const others = R.ROSTER.map((p) => p.id).filter((x) => !five.includes(x));
		const seats = [0, 1].map((i) => ({ name: 'P' + i, pets: [five[(g * 2 + i * 3) % five.length], five[(g * 2 + i * 3 + 1) % five.length], others[(g * 3 + i) % others.length], others[(g * 3 + i + 4) % others.length], others[(g + i * 5 + 2) % others.length], others[(g * 7 + i + 6) % others.length]].filter((x, k, a) => a.indexOf(x) === k), cpu: i ? 'easy' : 'normal' }));
		const setup = { seed: 'set2-' + g, seats, opts: { powers: true } }, S = R.newMatch(setup), acts = [];
		for (let k = 0; k < 3000 && !S.over; k++) { const n0 = acts.length; runCpus(S, (s) => R.playerOf(S, s).cpu, (s, a) => acts.push([s, a]), 1); if (acts.length === n0) break; }
		for (const e of S.log) if (e.t === 'power') seen.add(e.name);
		if (S.over) ended++;
		if (J(R.replay({ setup, actions: acts })) !== J(S)) same = false;
	}
	A(ended === 12 && same, "12 computer matches with the second printing's Pets: all end, each rebuilt from its recipe", { ended, same });
}

// ---------- the computer plays the full game: every match ends, every action legal, a replay rebuilds it
{
	const powered = R.PETS.filter((p) => p.powers).map((p) => p.id);
	let ended = 0, choices = 0, agree = true, same = true, powersSeen = new Set();
	for (let g = 0; g < 10; g++) {
		const pool = powered.slice(), pick = () => pool.splice((g * 5 + pool.length * 3) % pool.length, 1)[0];
		const tag = g % 5 === 4, n = tag ? 4 : 2 + (g % 3);
		const seats = []; for (let i = 0; i < n; i++) seats.push({ name: 'P' + i, pets: [pick(), pick(), pick() || 'p2'], cpu: i % 2 ? 'easy' : 'normal' });
		const setup = { seed: 'pz' + g, seats, opts: { powers: true }, ...(tag ? { tagTeam: true } : {}) };
		const S = R.newMatch(setup), acts = [];
		for (let k = 0; k < 3000 && !S.over; k++) {
			const seat = R.toAct(S);
			if (k % 7 === 0 && !S.pending && J(R.legal(R.fromView(R.view(S, seat)), seat).map((a) => a.t + (a.i ?? '')).sort()) !== J(R.legal(S, seat).map((a) => a.t + (a.i ?? '')).sort())) agree = false;
			const n0 = acts.length;
			runCpus(S, (s) => R.playerOf(S, s).cpu, (s, a) => { acts.push([s, a]); if (a.t === 'choose') choices++; }, 1);
			for (const e of S.log) if (e.t === 'power') powersSeen.add(e.name);
			if (acts.length === n0) break;
		}
		if (S.over) ended++;
		if (J(R.replay({ setup, actions: acts })) !== J(S)) same = false;
	}
	A(ended === 10 && same, '10 computer matches with Pet Powers (2-4 players, Tag-Team): all end, each rebuilt exactly from its recipe', { ended, same });
	A(agree, 'a seat\'s actions read from its view are the engine\'s (questions included)');
	A(choices > 5 && powersSeen.size >= 10, `the computers answer the powers' questions (${choices} answers; ${powersSeen.size} different powers went off)`);
}

// ---------- the third printing, batch 2 (rules 16): Fluffy / Lighty, Cocororo (both forms), Cookie Man
{   // Fluffy (red + yellow): Gentle Glide (Saffron) is Playtime's power
	const S = match(['Fluffy', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 0, 'O');
	A(fired(S, 'Gentle Glide') === 1 && S.choice && /^Gentle Glide: move a color from which Pet/.test(S.choice.prompt), 'Fluffy turns Saffron (orange + yellow): Gentle Glide asks which color to move', S.choice && S.choice.prompt);
}
{   // Zap! (Hazel: yellow + black): a card out of the Rival's hand, then Fluffy is Lighty
	const S = match(['Fluffy', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	const B = R.playerOf(S, 'b'), h0 = B.hand.length, s0 = B.scrap.length;
	turnOf(S, 'a', ['K']); paint(S, 'a', 'a0', 0, 'K');
	const v = R.view(S, 'a').pets.a0;
	A(fired(S, 'Zap!') === 1 && B.hand.length === h0 - 1 && B.scrap.length === s0 + 1 && S.log.some((e) => e.t === 'zaphand' && e.seat === 'b'), "Fluffy turns Hazel: Zap! scraps 1 card from the Rival's hand (1 Rival: no question)");
	A(S.pets.a0.f === 1 && v.name === 'Lighty' && v.printed.join() === 'Y,K' && pw(S, 'a0', 'lightningLighty').on, 'then Fluffy transforms into Lighty (yellow + black: her Lightning, Hazel, is on)');
}
{   // Lighty's Lightning: a Rival's Pet that throws at a Pet on her painter's Palette is wiped out (the color still lands)
	const S = match(['Fluffy', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	S.pets.a0.f = 1;   // (Lighty)
	place(S, 'b1', 'P'); dress(S, 'b1', 0, 'R');   // (Poppy, red + blue: purple, on the Canvas with a red to throw)
	turnOf(S, 'b', []);
	A(act(S, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a1', toSlot: 0 }) === null && R.whereIs(S, 'b1').zone === 'wiped' && S.log.some((e) => e.t === 'lightning' && e.hit === 'b1' && e.at === 'a1') && S.log.some((e) => e.t === 'splat' && e.uid === 'a1'), "Poppy throws at Furball on Lighty's Palette: Lightning wipes Poppy out; the red still splats Furball");
	const T = match(['Fluffy', 'Furball', 'Mia'], ['Mush-Kit', 'Poppy', 'Furball']);
	T.pets.a0.f = 1; dress(T, 'a1', 0, 'R');   // (Furball has a color to take)
	turnOf(T, 'b', ['P']); paint(T, 'b', 'b0', 1, 'P');   // Mush-Kit green + purple: Poison Bite
	A(fired(T, 'Poison Bite') === 1 && T.choice && T.choice.opts.some((o) => o.v && o.v.uid === 'a1'), 'set up: Mush-Kit\'s Poison Bite asks which color to take');
	act(T, 'b', { t: 'choose', i: T.choice.opts.findIndex((o) => o.v && o.v.uid === 'a1') });
	A(R.whereIs(T, 'b0').zone === 'wiped' && T.log.some((e) => e.t === 'lightning' && e.hit === 'b0') && T.log.some((e) => e.t === 'take' && e.uid === 'a1'), "a power that picks a Pet on Lighty's Palette targets it too: Poison Bite takes the red, then Mush-Kit is wiped out");
	const U = match(['Fluffy', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	place(U, 'b1', 'P'); dress(U, 'b1', 0, 'R'); turnOf(U, 'b', []);
	A(act(U, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a1', toSlot: 0 }) === null && R.whereIs(U, 'b1').zone === 'canvas' && !U.log.some((e) => e.t === 'lightning'), 'no Lighty (Fluffy has not transformed): the thrower is fine');
	const O = match(['Fluffy', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball'], true, 'pw', 15);
	O.pets.a0.f = 1; place(O, 'b1', 'P'); dress(O, 'b1', 0, 'R'); turnOf(O, 'b', []);
	A(O.rev === 15 && act(O, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a1', toSlot: 0 }) === null && R.whereIs(O, 'b1').zone === 'canvas', 'a match begun on rules 15 replays without it');
}
{   // Cocororo (yellow + green): Thunk (Buttermilk) hides it; revealed, Moonlight transforms it into the golem
	const S = match(['Cocororo', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	turnOf(S, 'a', ['W']); paint(S, 'a', 'a0', 1, 'W');
	A(fired(S, 'Thunk') === 1 && S.choice && /^Thunk: hide Cocororo under which Pet/.test(S.choice.prompt) && !S.choice.opts.some((o) => o.v === 'a0'), 'Cocororo turns Buttermilk (yellow + white): Thunk asks which other Pet to hide under');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === 'a1') });
	A(!R.inPlay(S, 'a0') && S.pw.hidden.a0, 'Cocororo is hidden under Furball');
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a1', 0, 'B'); act(S, 'a', { t: 'move', pet: 'a1' });
	const v = R.view(S, 'a').pets.a0;
	A(R.inPlay(S, 'a0') && fired(S, 'Moonlight') === 1 && S.pets.a0.f === 1 && v.printed.join() === 'O,O' && pw(S, 'a0', 'stoneGuardian').on, 'Furball moves away: Cocororo is revealed, and Moonlight turns it into the golem (orange + orange: Stone Guardian on)');
	// Stone Guardian: "Your other pets can't be splatted."
	place(S, 'b1', 'P'); dress(S, 'b1', 0, 'R'); turnOf(S, 'b', []);
	const why = act(S, 'b', { t: 'throw', from: 'b1', slot: 0, to: 'a2', toSlot: 0 });
	A(/Stone Guardian/.test(why || '') && !R.legal(S, 'b').some((a) => a.t === 'throw' && a.to === 'a2'), "the golem's other Pets can't be splatted (Mia: refused, and not offered)", why);
	A(R.legal(S, 'b').some((a) => a.t === 'throw' && a.to === 'a0'), 'the golem itself can be');
}
{   // Daylight: the golem, wiped out, turns back into Cocororo instead
	const S = match(['Cocororo', 'Mia', 'Seven Sisters'], ['Snaboom', 'Poppy', 'Palee']);
	S.pets.a0.f = 1;   // (the golem)
	turnOf(S, 'b', ['K', 'K']); paint(S, 'b', 'b0', 0, 'K'); paint2(S, 'b', 'b0', 1, 'K');   // Snaboom: Kaboom!
	A(fired(S, 'Kaboom!') === 1 && R.whereIs(S, 'a0').zone === 'palette' && !S.pets.a0.f && S.log.some((e) => e.t === 'daylight' && e.uid === 'a0') && ['a1', 'a2'].every((u) => R.whereIs(S, u).zone === 'wiped'), 'Kaboom! wipes out the Palette: the golem turns back into Cocororo instead (Daylight); the others are wiped out');
}
{   // Cookie Man (yellow + blue): Chocolate Chip Blaster (Saffron) throws 1 of his colors at any Pet
	const S = match(['Cookie Man', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 1, 'O');
	A(fired(S, 'Chocolate Chip Blaster') === 1 && S.choice && /throw the orange at which Pet/.test(S.choice.prompt) && S.choice.opts.some((o) => o.v && o.v.uid === 'b1'), "Cookie Man turns Saffron: he throws his orange (his only color card) at any Pet, a Rival's on its Palette too");
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'b1' && o.v.slot === 0) });
	A(!S.pets.a0.slots[1].length && R.colorsOf(S, 'a0').join() === 'Y,B' && S.log.some((e) => e.t === 'splat' && e.uid === 'b1' && e.c === 'O'), 'the orange leaves Cookie Man (yellow + blue again) and splats Poppy');
}
{   // Chocolate Kick (Indigo: blue + purple): a Pet off the Canvas, and all its colors into the hand
	const S = match(['Cookie Man', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	place(S, 'b1', 'P'); dress(S, 'b1', 0, 'R'); const red = S.pets.b1.slots[0][0];
	turnOf(S, 'a', ['P']); paint(S, 'a', 'a0', 0, 'P');
	A(fired(S, 'Chocolate Kick') === 1 && S.choice && S.choice.opts.some((o) => o.v === 'b1'), 'Cookie Man turns Indigo: Chocolate Kick asks which Pet to move off the Canvas');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === 'b1') });
	A(R.whereIs(S, 'b1').zone === 'palette' && !S.pets.b1.slots[0].length && R.playerOf(S, 'a').hand.includes(red), "Poppy is moved off the Canvas, and her red goes into Cookie Man's painter's hand");
}

// ---------- the third printing, batch 3 (rules 17): Frogonot, Bananacat, Lava Survivors, Pebble
{   // Frogonot (green + purple): Super Boosters (Olive) moves 1 of your Pets to the Canvas, not the turn's Move
	const S = match(['Frogonot', 'Poppy', 'Mia'], ['Cosmo', 'Furball', 'Palee']);
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 1, 'O');
	A(fired(S, 'Super Boosters') === 1 && S.choice && S.choice.opts.some((o) => o.v && o.v.uid === 'a1' && o.v.to === 'P') && !S.choice.opts.some((o) => o.v && o.v.uid === 'a2'), 'Frogonot turns Olive: Super Boosters offers the Pets that can go (Poppy, purple), not Mia');
	act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v && o.v.uid === 'a1') });
	A(R.whereIs(S, 'a1').zone === 'canvas' && R.whereIs(S, 'a1').spot === 'P' && !S.used.move, 'Poppy moves to the purple spot; the turn\'s Move is still there');
}
{   // Explore (Turquoise): Frogonot moves -> a card from the deck into the hand, then a shuffle
	const S = match(['Frogonot', 'Poppy', 'Mia'], ['Cosmo', 'Furball', 'Palee']);
	turnOf(S, 'a', ['G']); paint(S, 'a', 'a0', 1, 'G'); act(S, 'a', { t: 'move', pet: 'a0' });   // green + green: to the green spot
	A(R.whereIs(S, 'a0').spot === 'G' && fired(S, 'Explore') === 0, 'set up: Frogonot (green) on the green spot; Explore is not on (not Turquoise)');
	turnOf(S, 'a', ['B']); const h0 = R.playerOf(S, 'a').hand.length - 1; paint(S, 'a', 'a0', 1, 'B');   // green + blue: Turquoise, no spot: back to the Palette
	A(R.whereIs(S, 'a0').zone === 'palette' && fired(S, 'Explore') === 1 && S.choice && /^Explore/.test(S.choice.prompt), 'turned Turquoise, Frogonot goes back to its Palette: it moved, so Explore asks for a card from the deck');
	act(S, 'a', { t: 'choose', i: 0 });
	A(R.playerOf(S, 'a').hand.length === h0 + 1 && S.log.some((e) => e.t === 'explore'), 'the card goes into the hand');
}
{   // Bananacat (orange + yellow): Secret Hatch (Peach) puts a card from the hand at the bottom of the deck
	const S = match(['Bananacat', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	turnOf(S, 'a', ['W', 'R']); paint(S, 'a', 'a0', 1, 'W');
	A(fired(S, 'Secret Hatch') === 1 && S.choice && /^Secret Hatch/.test(S.choice.prompt), 'Bananacat turns Peach (orange + white): Secret Hatch asks which card');
	const red = card(S, 'a', 'R'); act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === red) });
	A(R.playerOf(S, 'a').deck[0] === red && !R.playerOf(S, 'a').hand.includes(red), 'the red goes to the bottom of the deck');
}
for (const bottom of ['B', 'R']) {   // Blueberry Flavor (Sky): the bottom card; blue wipes out every Pet on the Canvas
	const S = match(['Bananacat', 'Furball', 'Mia'], ['Cosmo', 'Poppy', 'Furball']);
	place(S, 'b1', 'P');
	turnOf(S, 'a', ['B', 'W']); paint(S, 'a', 'a0', 0, 'B');
	const D = R.playerOf(S, 'a').deck, k = D.findIndex((x) => S.cards[x].c === bottom); D.unshift(D.splice(k, 1)[0]);   // (the bottom card, after the hand went back)
	paint2(S, 'a', 'a0', 1, 'W');
	const hit = R.whereIs(S, 'b1').zone === 'wiped';
	A(fired(S, 'Blueberry Flavor') === 1 && S.log.some((e) => e.t === 'bottom' && e.c === bottom) && hit === (bottom === 'B'), bottom === 'B' ? 'Bananacat turns Sky: the bottom card is blue: every Pet on the Canvas is wiped out' : 'the bottom card is red: nothing is wiped out');
}
{   // Lava Survivors (blue + purple): Shrink the Lava! (Russet): 3 spots picked when it comes on, closed while it is on
	const S = match(['Lava Survivors', 'Furball', 'Mia'], ['Poppy', 'Cosmo', 'Furball']);
	turnOf(S, 'a', ['O']); paint(S, 'a', 'a0', 0, 'O');   // orange + purple
	A(fired(S, 'Shrink the Lava!') === 1 && S.choice && /1 of 3/.test(S.choice.prompt) && S.choice.opts.length === 6, 'Lava Survivors turns Russet: Shrink the Lava! asks for 3 spots of the 6');
	for (const c of ['P', 'O', 'Y']) act(S, 'a', { t: 'choose', i: S.choice.opts.findIndex((o) => o.v === c) });
	A(!S.choice && J(S.pw.lava.a0) === J(['P', 'O', 'Y']), 'purple, orange and yellow are lava');
	turnOf(S, 'b', []);
	A(/lava/.test(act(S, 'b', { t: 'move', pet: 'b0' }) || '') && !R.legal(S, 'b').some((a) => a.t === 'move' && a.pet === 'b0'), 'Poppy (purple) can\'t move to the purple spot');
	const V = R.fromView(R.view(S, 'b'));
	A(J(V.pw.lava) === J(S.pw.lava), 'the lava is in the view (the computers and the spectators know)');
	turnOf(S, 'a', ['B']); paint(S, 'a', 'a0', 0, 'B');   // blue + purple again: off
	turnOf(S, 'b', []);
	A(!S.pw.lava && S.log.some((e) => e.t === 'lavaoff') && act(S, 'b', { t: 'move', pet: 'b0' }) === null, 'the power goes off: the lava cools and Poppy can move there');
}
{   // Fast Mode (Turquoise): every painter draws 2 at the start of a turn while it is on
	const S = match(['Lava Survivors', 'Furball', 'Mia'], ['Poppy', 'Cosmo', 'Furball']);
	turnOf(S, 'a', ['G']); paint(S, 'a', 'a0', 1, 'G');   // blue + green
	const h = R.playerOf(S, 'b').hand.length; act(S, 'a', { t: 'pass' });
	A(pw(S, 'a0', 'fastMode').on && R.curPlayer(S).seat === 'b' && R.playerOf(S, 'b').hand.length === h + 2, 'Lava Survivors Turquoise: the Rival draws 2 at the start of their turn');
}
{   // Pebble (green + blue): Force Field: a Pet on Pebble's Palette can't be splatted by any color but red
	const S = match(['Pebble', 'Furball', 'Mia'], ['Poppy', 'Cosmo', 'Furball']);
	place(S, 'b0', 'P'); dress(S, 'b0', 0, 'R'); dress(S, 'b0', 1, 'Y');
	turnOf(S, 'b', []);
	A(/Force Field/.test(act(S, 'b', { t: 'throw', from: 'b0', slot: 1, to: 'a1', toSlot: 0 }) || ''), 'yellow at Furball on Pebble\'s Palette: refused (Force Field)');
	A(act(S, 'b', { t: 'throw', from: 'b0', slot: 0, to: 'a1', toSlot: 0 }) === null && S.log.some((e) => e.t === 'splat' && e.uid === 'a1' && e.c === 'R'), 'red still splats');
}
{   // Withdraw (Celadon): Pebble can't be splatted, painted, moved or wiped out until its painter's next turn
	const S = match(['Pebble', 'Furball', 'Mia'], ['Poppy', 'Cosmo', 'Furball']);
	turnOf(S, 'a', ['W', 'Y']); paint(S, 'a', 'a0', 1, 'W');   // green + white
	A(fired(S, 'Withdraw') === 1 && S.pw.withdrawn && S.pw.withdrawn.a0 === 'a' && /Withdraw/.test(paint2(S, 'a', 'a0', 0, 'Y') || ''), 'Pebble turns Celadon: Withdraw; it can\'t be painted');
	place(S, 'b0', 'P'); dress(S, 'b0', 0, 'R'); act(S, 'a', { t: 'pass' });
	A(/Withdraw/.test(act(S, 'b', { t: 'throw', from: 'b0', slot: 0, to: 'a0', toSlot: 0 }) || ''), 'it can\'t be splatted (not by red either) through the Rival\'s turn');
	act(S, 'b', { t: 'pass' });
	A(!S.pw.withdrawn && S.log.some((e) => e.t === 'unwithdraw'), 'and it comes out at its painter\'s next turn');
}
{   // a match begun on rules 16 has none of batch 3
	const S = match(['Pebble', 'Lava Survivors', 'Frogonot'], ['Poppy', 'Cosmo', 'Bananacat'], true, 'pw', 16);
	A(S.rev === 16 && ['a0', 'a1', 'a2', 'b2'].every((u) => !(R.view(S, null).pets[u].powers || []).length), 'a match begun on rules 16 replays without their powers');
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
