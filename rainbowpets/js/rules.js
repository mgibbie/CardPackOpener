// rules.js — RAINBOW PETS, the basic game (game by Daniel Espinoza; the rulebook: "Rainbow Pets, Rulebook and Play
// Guide"). Pure and deterministic: a match is its setup (seed, seats, each seat's pets, the options) and its actions, so
// replays, spectating, resume and the server's referee all rebuild it the same way. No page, no storage.
//
// THE GAME, as the rulebook has it (2-4 players):
//   * each player has a Palette of 3 spots (a Pet in each), Extra Pets beside it, a Deck of Color Cards, a Hand (3 to
//     start, secret) and a Scrap Pile. The Canvas, shared, has 6 spots: R O Y G B P, around a wheel.
//   * a Pet has 2 color symbols; its TRUE COLOR is their mixture. A Color Card laid on a symbol covers it (cards stack).
//   * a turn: draw 1, then up to 3 actions, each once: PAINT 1 of your Pets with a card from your Hand, MOVE 1 of your
//     Pets from your Palette to the Canvas spot of its true color (covering whoever is there), let 1 of your Pets THROW
//     the top card of one of its symbols at another Pet. The turn ends after all 3, or on "pass".
//   * OPPOSITE COLORS (across the wheel: R-G, O-B, Y-P; and white-black; and, the maker 2026-12-08, 2 whites or 2 blacks:
//     rules rev 3) on one Pet's 2 symbols WIPE IT OUT: it leaves
//     play and the cards on it go to their owners' Scrap Piles.
//   * a Pet on the Canvas whose color changes moves to its new color's spot, or back to its Palette if it has none.
//   * a NEWSPAPER (in the deck) is played on any player's turn, onto a Pet about to be splatted: the throw is stopped and
//     the thrown card scrapped (the free throw is used up).
//   * win: 3 of your Pets on the Canvas at once, or every Rival out. A painter is out when every Pet of theirs is wiped
//     out, or (rules rev 8, the maker; from rev 9 when they start a turn) when none of their Pets is in play and they have no
//     Extra Pet to bring in.
//
// WHERE THE RULEBOOK IS SILENT, these are this engine's choices (MIX and the rest are exported so a page can say them):
//   * mixing: the same color is itself; two PRIMARIES make the secondary between them (R+Y = O, Y+B = G, R+B = P). A
//     primary is made only by 2 of the same (the game's maker, 2026-11-29). Two secondaries (O+G, G+P, O+P) make no
//     single color and no Canvas color: Olive, Russet and Slate go back to the Palette (the maker, 2026-12-08: "if it was
//     green in the green spot but you add orange it becomes olive and moves back to the palette"; rules rev 3. Under rev 2
//     such a Pet could go to the spot of EITHER of its colors).
//   * SWATCHES AND BLENDS (the maker's words, 2026-12-08): one color is a swatch, a Pet's two swatches together are a
//     BLEND, and every blend has a name (BLEND: Saffron is orange + yellow, Sky is white + blue ...). Only the blends
//     named for a Canvas color go to the Canvas: 2 of the same, and Orange (R+Y), Green (Y+B), Purple (R+B). Colors next to each other (R+O) make an in-between shade that is no Canvas color; white or black with a color makes a
//     tint or shade that is no Canvas color (unless the White = No Color option is on).
//   * a Pet is checked for a wipe-out when its colors CHANGE (a Pet printed with 2 opposites, like Love, plays until then).
//   * a Pet sent back to a full Palette covers the spot with the fewest Pets (leftmost on a tie).
//   * the deck: 4 of each rainbow color, 2 white, 2 black and 2 Newspapers (30 cards).
//   * an empty deck draws nothing (unless the Deck-Out option is on).
//   * the first player is drawn from the seed.
//   * PET POWERS (the full game) are the option opts.powers: see "Pet Powers" below.
//
// TAG-TEAM (the rulebook's optional rule: "2v2 match for 4 players. Partners play with 2 Palettes and 2 Decks. Both
// players' Pets work together as a team. Each player can paint 1 Pet and throw 1 Color per turn, but only move 1 Pet per
// team"). setup.tagTeam with 4 seats: seats a + b are one team, c + d the other. This engine's reading of it:
//   * a TEAM TURN is the partners' turns one after the other (a then b, then c then d); each partner draws, paints once
//     and throws once, and the team moves 1 Pet in all (whoever moves it, the partner's turn starts with Move used).
//   * "work together": a player may paint, move and throw with their partner's Pets as their own, and a Pet on either
//     partner's Palette can throw at the other's. Extra Pets go to their own player's Palette.
//   * the team wins with 3 of its Pets on the Canvas (either partner's), or when every Rival Pet is wiped out. A partner
//     who leaves is out; their Pets stay with the team.
//   * a STALEMATE ends it: once every deck is empty, if STALL_ROUNDS rounds in a row pass with nobody doing anything, or
//     LATE_ROUNDS rounds go by whatever is done, the player with the most Pets on the Canvas wins (then the most Pets
//     left); still level, it is a draw. (Without it a match whose decks are spent can go on for ever.)
import { makeRng } from '../../overworld/rules/rng.js';
import { PETS, petById, ROSTER } from './pets.js';
import { petByIdRev2 } from './pets_rev2.js';

// 2 (2026-11-29): two secondaries no longer mix to a primary (mix(); a match keeps the rev it began on).
// 3 (2026-12-08, the maker on a call + his printed cards): a power's banner is a BLEND (both swatches, exactly), the
//   printed Starter cards give banners and types (pets.js), two secondaries have no Canvas spot, and 2 whites or 2
//   blacks wipe a Pet out.
// 4 (2026-12-08): the printed powers of Mia, Seven Sisters / Blob and Banini / Golden Banini (pets.js `since: 4`; a match
//   begun on rev 3 plays those Pets without them, as it was dealt).
// 5 (2026-12-08): the printed powers of Poppy / Sunshine Poppy, Palee and Lightning Ball / Rainbow Star (`since: 5`).
// 6 (2026-12-08): the printed powers of Furball / Rockball, Cosmo / Baaz and Crinkle / Crokle (`since: 6`): all 12 Pets
//   of the roster now play their cards. A second form can transform back (Coast is Clear).
// 7 (2026-12-09, the maker's answers): Super Lightning Strike's "1 player" is any painter (yourself too); Painto paints
//   any Pet in play; a heal may be given to any painter's wiped-out Pet; a color thrown by a POWER (Lightning Shield,
//   Sushi Bomb) can be stopped by a Newspaper, as a Pet's own throw can.
// 8 (2026-12-12, the maker: "If you have no more pets in play, you lose. Since covering up a pet technically makes it 'not in
//   play'"; his case: a painter's last Pet covered on the Canvas, whose turns were then skipped): a painter with no Pet in
//   play (none showing on their Palette or the Canvas) and no Extra Pet to bring in is OUT, at once (the owner: Extra Pets
//   keep you in; it takes effect the moment it happens). In Tag-Team the team is out when neither partner has one. A Pet
//   hidden by its own Hide Away is not counted as covered (this engine's reading: a power of yours never puts you out).
// 9 (2026-12-12, the owner: "You lose when you start a turn with no pets in play or extra pets"): the rev 8 rule is checked
//   when a painter STARTS A TURN, not the moment it happens, so a covered Pet uncovered before that turn (the Pet on top
//   moved away or was wiped out) keeps its painter in. In Tag-Team, when a partner starts a turn and neither partner has a
//   Pet in play or an Extra Pet, the team is out. A match begun on rev 8 checks at once, as it did.
// 10 (2026-12-19, the maker's second printing, first batch; the owner: "All 18, in batches"): the printed powers of White Out,
//   Good Morning / Bad Evening, Mushy / Fireball Mushy, Screblbebl and Umber / Omni (`since: 10`). Two rules come with them:
//   * A LAST ACT: a Quick power whose banner is a wipe-out blend (Omni's Destruction is black + white) goes off when its Pet
//     becomes that blend, and THEN the Pet is wiped out (the maker's order of events, 2026-12-08: the blend changes, powers,
//     wipe-outs). Before rev 10 no Pet in the game had such a banner.
//   * A SPLAT KNOWS ITS THROWER (Midnight Mischief: "If Bad Evening splats a Rival's pet ...").
//   This engine's readings (for the maker): Sticky Caramel's "can't be moved off the Canvas" stops powers and Fly Around
//   moving them off, and a Pet whose color changes stays on its spot; Sound Beam stops the next power a Rival's Pet sets off
//   (Quick, or an If/Then that waits its turn); "the next turn" is the power's painter's; Destruction wipes out covered Pets
//   on the Canvas too; a color taken into a hand (Shrink and Hide) is that painter's card from then on.
// 11 (2026-12-19, the second printing, batch 2): Mush-Kit / Mush-Cat, Snaboom, Sword of Ragnorok, Raiyofo and Firebright
//   (`since: 11`). The owner's calls: WARM is red, orange, yellow and COOL green, blue, purple (white, black and a Newspaper
//   are neither); a color TAKEN from a Pet goes into the taker's hand, as their card. This engine's readings (for the maker):
//   Glow's look at the Rivals' hands lasts the rest of that turn, for its painter only; Steal takes from every painted Pet
//   in play but Snaboom, the first warm swatch of each (left, then right); Kaboom! wipes out covered Pets on that Palette too;
//   Lightning Blast draws its second card only after a throw; Fire Hop goes to its blend's spot (Red) without the turn's
//   Move, and not if that spot is barred to it; Lava Flow counts the Pets showing on the Canvas.
// 12 (2026-12-19, the second printing, batch 3): Fuzzybear / Dark Fuzzybear, Macey, Mimifly and Otis / Skratch (`since: 12`).
//   This engine's readings (for the maker): Chill turns off every other Pet's powers, anyone's, till its painter's next turn;
//   Death Stare's "didn't move" counts any move of hers that turn (a Move, a power's); Creepy Tea Fireworks' color is barred
//   from that Rival's PAINTING (hand and powers) for the rest of the game, not from throws; Macey's Lightning: "next to it" is
//   the spots beside it (on a Palette, left and right; on the Canvas, round the wheel); Fake-Out scraps the color whose going
//   leaves Macey standing if there is one; Small but Mighty answers a power that moves her off (a Move can't); Camouflage
//   paints the 2 colors that Pet shows now; Crystal Chaos's wipe-out and Otis's scrap come only after a heal; War-Forged
//   Heart draws for every Pet wiped out while Skratch is in play (his own wipe-out excepted).
// 13 (2026-12-19, the second printing, batch 4: all 18 now play): Pom-Pow / Lighter, Roller / Roller VStar, Crimson Knight
//   and The Scammer (`since: 13`). This engine's readings (for the maker): Planet Watcher draws for every move to or from
//   the Canvas (a Move, a power's, a color change that sends a Pet back), one card each; Cosmic Spell takes 1 red, 1 yellow
//   and 1 blue (those it finds); Paint Splash paints any Pet in play from the hand; Lava Paint: "painted" is a paint (from
//   a hand, a deck or a scrap pile), not a splat; None Shall Pass answers a throw by a power too; THE SCAMMER'S SWAP: he is
//   not wiped out, he goes to that Rival's Extra Pets and plays for them, and the Extra Pet he is swapped with comes to his
//   painter's Extra Pets and plays for them (his painter chooses which).
// 14 (2026-12-20, the maker's answer, by text to the owner): THE SCAMMER'S TRADE: "It is a trade. The Scammer is only wiped
//   out when it comes into play, so the rival's extra pet moves to the player's in-play position, and the scammer moves to the
//   rival's extra pets position." The Rival's Extra Pet takes The Scammer's very place (his Palette spot or Canvas spot, at
//   his place in its stack), plays for his painter, and settles there like any Pet whose colors are new to that spot; The
//   Scammer goes to that Rival's Extra Pets. (Rev 13 put the traded Pet among his painter's Extra Pets.) His other answers
//   confirm what is built: powers first, then wipe-outs, then moves; Steal takes from your own Pets too; "take" always means
//   into your hand.
// 15 (2026-12-20, the maker's third printing, batch 1): Chicky, Perica and Fuki play, as their cards print them (`since: 15`).
//   Their powers were built from the sheet's texts; the cards keep the words and print other banners: Ice Power and Hide are
//   Sky (blue + white: the Pet's own colors, so, like any Quick power, they go off when the Pet turns Sky again, not at the
//   start), Egg Shell is Buttermilk (yellow + white), Cloud Walk is Blue, Little Footprints and Secret Dance are always on.
// 16 (2026-12-20, the third printing, batch 2): Fluffy / Lighty, Cocororo (both forms) and Cookie Man (`since: 16`). This
//   engine's readings: Gentle Glide is Playtime's words, so Playtime's power; Zap! scraps a card at random from the Rival's
//   hand (it is hidden); LIGHTY'S LIGHTNING (the owner, 2026-12-20: "targets" = any throw or power that picks the pet): a
//   Rival's Pet that throws a color at, or picks with a power, a Pet on Lighty's painter's Palette is wiped out after it
//   (the throw or the power still happens); Thunk is Hide's power; Moonlight goes off when Cocororo is revealed; Daylight:
//   wiped out, the golem turns back into Cocororo instead (its colors scrapped); Stone Guardian: no color lands on the
//   golem painter's other Pets, from any thrower; Chocolate Chip Blaster throws 1 of Cookie Man's own colors at any Pet in
//   play (wherever he stands); Chocolate Kick moves 1 Pet off the Canvas, then takes every color on it into the hand.
// 17 (2026-12-20, the third printing, batch 3: all 11 now play): Frogonot, Bananacat, Lava Survivors and Pebble (`since: 17`).
//   This engine's readings: Super Boosters moves 1 of your Palette's Pets to the Canvas as a Move would (its spot, the
//   footprints and lava, Max Blizzard) without using the turn's Move; EXPLORE goes off whenever Frogonot's place changes
//   while it is in play (a Move, a power's, a shift on the Canvas, back to the Palette); Secret Hatch puts a card from the
//   hand at the bottom of the deck; Blueberry Flavor shows the bottom card: a Blue Color Card wipes out every Pet on the
//   Canvas (covered ones too, like Destruction); SHRINK THE LAVA (the owner, 2026-12-20): its painter picks 3 Canvas spots
//   the moment its banner comes on, and no Pet can move to them while it stays on (Pets already there stay); Fast Mode:
//   every painter draws 2 at the start of a turn while it is on; Force Field: no color but red lands on a Pet on Pebble's
//   painter's Palette; Withdraw: until its painter's next turn Pebble can't be splatted, painted, moved or wiped out.
//   REV 18 (the maker, 2026-12-21): a Quick power printed in its Pet's own colors (Chicky's Ice Power, Fuki's Hide, ...)
//   goes off at the START when the Pet is on a Palette, as it would coming onto the Palette from the extra zone.
// 19 (the maker, Dan, 2026-12-24, by the owner, on a replay where The Scammer, printed black + white, stayed in play):
//   * GAME START: "there should be an official 'game start' moment with an on-screen announcement, then in-play Pets are
//     checked for blends, then wipe outs, then powers." A Pet printed in colors that wipe it out (The Scammer: black and
//     white) is wiped out there, and his Blox Fruits Rolex goes off. (Before: a Pet was only checked when a color landed.)
//   * the same check when a Pet comes into play from the Extra Pets (the owner: "wiped out as soon as it comes into play").
//   * THE ORDER when a color is thrown: "color is thrown, check for splat, check for new blends, check for activated powers,
//     check for wipe-outs, check for movement": the thrower's own move (back to its Palette, or to another Canvas spot) now
//     comes after the splat it threw, not before.
export const RP_RULES_REV = 19;
export const WHEEL = Object.freeze(['R', 'O', 'Y', 'G', 'B', 'P']);
export const COLORS = Object.freeze([...WHEEL, 'W', 'K']);
export const COLOR_NAME = Object.freeze({ R: 'red', O: 'orange', Y: 'yellow', G: 'green', B: 'blue', P: 'purple', W: 'white', K: 'black' });
// (the maker's own colors: his sheet's Blends tab, "Hexadecimal", 2026-12-21. A single color is its 2-of-a-kind row)
export const COLOR_HEX = Object.freeze({ R: '#ff3243', O: '#f7963b', Y: '#fff36a', G: '#82d868', B: '#61b7ff', P: '#b85ed6', W: '#fffcf7', K: '#27272a' });
/** Every named blend's color, as the maker gives it (keyed as blendKey does: 'BW' is Sky). Display only: no rule reads it. */
export const BLEND_HEX = Object.freeze({
	RR: '#ff3243', RO: '#f87534', OO: '#f7963b', OY: '#ffcb4e', YY: '#fff36a', YG: '#d7f87a', GG: '#82d868', GB: '#54dedf', BB: '#61b7ff', BP: '#6f82ba',
	PP: '#b85ed6', RP: '#e950bc', OP: '#d08888', OG: '#c5b862', GP: '#aeafa8', RK: '#7a3737', RW: '#ffc6cd', OK: '#a77b43', OW: '#ffdfaa', YK: '#8b8544',
	YW: '#fffcba', GK: '#5f7b46', GW: '#dbffcf', BK: '#3768a3', BW: '#b6e4ff', PK: '#83439e', PW: '#e0c9e9', KK: '#27272a', WW: '#fffcf7', WK: '#a9abb4',
});
export const OPPOSITE = Object.freeze({ R: 'G', G: 'R', O: 'B', B: 'O', Y: 'P', P: 'Y', W: 'K', K: 'W' });
export const SEATS = Object.freeze(['a', 'b', 'c', 'd']);
export const PALETTE = 3, HAND_START = 3, ACTIONS = Object.freeze(['paint', 'move', 'throw']);
// A TEAM IS 6 PETS (the game's maker, 2026-12-08: "it lets him pick 5 pets but it is supposed to be a team of 6"): 3 on the
// Palette, 3 Extra Pets, as the Palette mat draws them. TEAM_SIZE is what a player picks; the engine still takes 3 to 6
// (the Painter's Path's small teams, and matches recorded with 3 to 5).
export const TEAM_SIZE = 6;
export const TEAM_MIN = 3, TEAM_MAX = 6, STALL_ROUNDS = 2, LATE_ROUNDS = 10;
export const DECK = Object.freeze({ R: 4, O: 4, Y: 4, G: 4, B: 4, P: 4, W: 2, K: 2, N: 2 });   // N: a Newspaper
export const OPTIONS = Object.freeze({
	powers: { name: 'Pet Powers', say: 'The full game: a Pet\'s powers turn on when it is the blend on their banner.' },
	whiteClear: { name: 'White = No Color', say: 'Any color + white is that color (black + white is still a wipe-out).' },
	whiteHeal: { name: 'White Card Healing', say: 'On your turn, a white card from your Hand heals 1 of your wiped-out Pets (to your Extra Pets). Free.' },
	deckOut: { name: 'Deck-Out', say: 'If you cannot draw at the start of your turn, you lose.' },
	tempWipe: { name: 'Wipe-Outs are Temporary', say: 'Your wiped-out Pets heal at the start of your turn. Wipe out all of a Rival\'s Pets in 1 turn to beat them.' },
});
export const OPTION_KEYS = Object.freeze(Object.keys(OPTIONS));

// ---------------------------------------------------------------- colors
/** A blend's key: its two swatches in COLORS order ('OY', 'BW'). */
export const blendKey = (a, b) => (COLORS.indexOf(a) <= COLORS.indexOf(b) ? a + b : b + a);
/** Every blend's name, as the maker's chart has it (Color.Combos). Grey (W+K), White (W+W) and Black (K+K) are on the
 *  chart, and wipe a Pet out (the maker, 2026-12-08). */
export const BLEND = Object.freeze({
	RR: 'Red', OO: 'Orange', YY: 'Yellow', GG: 'Green', BB: 'Blue', PP: 'Purple', WW: 'White', KK: 'Black',
	RY: 'Orange', YB: 'Green', RB: 'Purple',
	RO: 'Scarlet', OY: 'Saffron', YG: 'Lime', GB: 'Turquoise', BP: 'Indigo', RP: 'Magenta',
	OP: 'Russet', OG: 'Olive', GP: 'Slate',
	RW: 'Pink', OW: 'Peach', YW: 'Buttermilk', GW: 'Celadon', BW: 'Sky', PW: 'Lavender',
	RK: 'Maroon', OK: 'Brown', YK: 'Hazel',   /* (the maker's final word, 2026-12-10: Hazel. His Blends sheet says Avocado; the sheet is the one that is out of date) */ GK: 'Forest', BK: 'Midnight', PK: 'Eggplant', WK: 'Grey',
});
export const blendName = (a, b) => BLEND[blendKey(a, b)] || null;
const wheelAt = (c) => WHEEL.indexOf(c);
/** Red, yellow and blue: no mix makes them, only 2 of the same. */
export const PRIMARY = Object.freeze(new Set(['R', 'Y', 'B']));
/**
 * Two colors mixed. -> { c: THE Canvas color, or null; cs: every Canvas spot it may go to ([c], [], or the 2 of an
 * "either"); wipe: are they opposites; name: what to call it; hex }
 * opts.whiteClear: any color + white is that color (black + white still wipes).
 * Rules rev 2 (the game's maker, 2026-11-29): red, yellow and blue come only from 2 of the same; two SECONDARIES (orange,
 * green, purple) make no single color, and the Pet may go to the spot of EITHER of them (c: null, cs: both).
 * Rules rev 3 (the maker, 2026-12-08): two secondaries have NO spot (cs: []), and a mix is called by its blend's name.
 */
export function mix(a, b, opts = {}, rev = RP_RULES_REV) {
	const m = mixOf(a, b, opts, rev), k = blendKey(a, b);
	// (a pair the maker names and colors shows in his color: its blend's, or, where the rules make it a single color, that color's)
	// (not with White Clears, where white + red is just red; and opposites are a muddy mess, but for white + black: Grey)
	const clear = opts.whiteClear && (a === 'W' || b === 'W') && a !== b;
	return BLEND_HEX[k] && !clear && (OPPOSITE[a] !== b || k === 'WK') ? { ...m, hex: BLEND_HEX[k] } : m;
}
function mixOf(a, b, opts = {}, rev = RP_RULES_REV) {
	const m = mix1(a, b, opts, rev);
	if (rev >= 3) { delete m.either; if (!m.wipe && !(opts.whiteClear && (a === 'W' || b === 'W') && a !== b)) m.name = blendName(a, b); }
	m.cs = m.either || (m.c ? [m.c] : []);
	delete m.either;
	return m;
}
function mix1(a, b, opts, rev) {
	if (OPPOSITE[a] === b) return { c: null, wipe: true, name: 'a muddy mess', hex: '#6b5a4a' };
	// (the maker, 2026-12-08: "black/black or white/white also wipe out the pet"; rules rev 3)
	if (rev >= 3 && a === b && (a === 'W' || a === 'K')) return { c: null, wipe: true, name: 'all ' + COLOR_NAME[a], hex: COLOR_HEX[a] };
	if (a === b) return { c: WHEEL.includes(a) ? a : null, wipe: false, name: COLOR_NAME[a], hex: COLOR_HEX[a] };
	if (opts.whiteClear && (a === 'W' || b === 'W')) { const o = a === 'W' ? b : a; return { c: WHEEL.includes(o) ? o : null, wipe: false, name: COLOR_NAME[o], hex: COLOR_HEX[o] }; }
	const blend = (x, y, t = 0.5) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(COLOR_HEX[x].slice(i, i + 2), 16) * (1 - t) + parseInt(COLOR_HEX[y].slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
	if (a === 'W' || b === 'W') { const o = a === 'W' ? b : a; return { c: null, wipe: false, name: 'light ' + COLOR_NAME[o], hex: blend(o, 'W', 0.45) }; }
	if (a === 'K' || b === 'K') { const o = a === 'K' ? b : a; return { c: null, wipe: false, name: 'dark ' + COLOR_NAME[o], hex: blend(o, 'K', 0.45) }; }
	const i = wheelAt(a), j = wheelAt(b), d = Math.min((i - j + 6) % 6, (j - i + 6) % 6);
	// Two PRIMARIES two steps apart make the secondary between them (R+Y = O). Two secondaries never make a primary (the
	// game's maker, 2026-11-29: "there's no way to mix red, yellow or blue; the Pet must have both of its colors matching";
	// and "they can go in the spot of either of their colors").
	if (d === 2 && (rev < 2 || (PRIMARY.has(a) && PRIMARY.has(b)))) { const mid = (i + 1) % 6 === (j + 5) % 6 ? (i + 1) % 6 : (i + 5) % 6; return { c: WHEEL[mid], wipe: false, name: COLOR_NAME[WHEEL[mid]], hex: COLOR_HEX[WHEEL[mid]] }; }
	if (d === 2) { const [x, y] = i < j ? [a, b] : [b, a]; return { c: null, either: [x, y], wipe: false, name: COLOR_NAME[x] + ' or ' + COLOR_NAME[y], hex: blend(a, b) }; }   // (2 secondaries: either spot)
	return { c: null, wipe: false, name: COLOR_NAME[a] + '-' + COLOR_NAME[b], hex: blend(a, b) };   // (next to each other: an in-between shade)
}

// ---------------------------------------------------------------- a match
/**
 * setup: { seed, seats: [{ name, pets: [pet id] (3 to 6, a player's own team is 6; the first 3 start on the Palette), cpu?: 'easy' | 'normal' }]
 *          (2 to 4), opts?: { whiteClear, whiteHeal, deckOut, tempWipe } }
 * -> the state. A setup that cannot be played -> null (setupProblems says why).
 */
export function setupProblems(setup) {
	const out = [];
	if (!setup || typeof setup !== 'object') return ['no setup'];
	if (!Array.isArray(setup.seats) || setup.seats.length < 2 || setup.seats.length > 4) out.push('2 to 4 players');
	else if (setup.tagTeam && setup.seats.length !== 4) out.push('Tag-Team is 4 players');
	for (const [i, s] of (setup.seats || []).entries()) {
		if (!s || !Array.isArray(s.pets) || s.pets.length < TEAM_MIN || s.pets.length > TEAM_MAX) { out.push(`player ${i + 1}: ${TEAM_MIN} to ${TEAM_MAX} pets`); continue; }
		if (!s.pets.every((id) => petById(id))) out.push(`player ${i + 1}: a pet that does not exist`);
		if (new Set(s.pets).size !== s.pets.length) out.push(`player ${i + 1}: the same pet twice`);
	}
	return out;
}
export function newMatch(setup) {
	if (setupProblems(setup).length) return null;
	const seed = String(setup.seed || 'rp');
	const opts = {}; for (const k of OPTION_KEYS) if (setup.opts && setup.opts[k] === true) opts[k] = true;
	// setup.rev: the rules a recorded match began on. A setup without one is a new match: it is stamped with today's rev,
	// so a recipe kept from it ({ setup, actions }) replays on the rules it was played on.
	const rev = Number.isInteger(setup.rev) && setup.rev >= 1 && setup.rev <= RP_RULES_REV ? setup.rev : RP_RULES_REV;
	if (setup.rev == null && Object.isExtensible(setup)) setup.rev = rev;
	const S = { v: 1, rev, seed, opts, rng: 0, players: [], pets: {}, cards: {}, canvas: {}, turn: 1, cur: 0, used: {}, phase: 'play', pending: null, over: null, n: 0, log: [] };
	const rng = makeRng(seed + ':deal');
	for (const c of WHEEL) S.canvas[c] = [];
	setup.seats.forEach((s, i) => {
		const seat = SEATS[i], P = { seat, name: String(s.name || 'Player ' + (i + 1)).slice(0, 24), cpu: s.cpu === 'easy' || s.cpu === 'normal' ? s.cpu : null,
			deck: [], hand: [], scrap: [], palette: [[], [], []], extra: [], wiped: [], out: false };
		// (s.wear: the finish each of its Pets wears, by Pet id: 1 Foil, 2 Holo, 3 Polychrome. A look, nothing more, kept on the
		// Pet as `w` only when it is one, so a match without them is as it always was; every painter and watcher sees it)
		s.pets.forEach((id, k) => { const uid = seat + k, w = s.wear && [1, 2, 3].includes(s.wear[id]) ? s.wear[id] : 0; S.pets[uid] = { uid, id, owner: seat, slots: [[], []], ...(w ? { w } : {}) }; if (k < PALETTE) P.palette[k].push(uid); else P.extra.push(uid); });
		let n = 0;
		for (const [c, k] of Object.entries(DECK)) for (let j = 0; j < k; j++) { const cid = seat + (n++); S.cards[cid] = { id: cid, c, owner: seat }; P.deck.push(cid); }
		for (let j = P.deck.length - 1; j > 0; j--) { const r = Math.floor(rng() * (j + 1)); [P.deck[j], P.deck[r]] = [P.deck[r], P.deck[j]]; }
		for (let j = 0; j < HAND_START; j++) P.hand.push(P.deck.pop());
		S.players.push(P);
	});
	S.cur = Math.floor(rng() * S.players.length);   // ("the player with the most colorful socks on goes first")
	if (setup.tagTeam) { S.teams = [['a', 'b'], ['c', 'd']]; S.tmove = false; S.cur = S.cur < 2 ? 0 : 2; }   // (a team's turn starts with its first player)
	S.rng = rng.state();
	if (opts.powers) { S.pw = { prev: {}, muted: {}, blocked: {}, guard: {}, hidden: {}, alone: {}, noWipe: false }; S.q = []; S.choice = null; sweep(S, true); }
	if (S.rev >= 19) gameStart(S);   // ("Game Start!": blends, then wipe-outs; the powers follow the first turn's start)
	startTurn(S);
	if (opts.powers && S.rev >= 18) startingPowers(S);
	return S;
}

// ---------------------------------------------------------------- where things are
const P_ = (S, seat) => S.players.find((p) => p.seat === seat) || null;
export const playerOf = P_;
export const curPlayer = (S) => S.players[S.cur];
/** The seats playing together with `seat` (itself included): its team in Tag-Team, else just itself. */
export const sideOf = (S, seat) => (S.teams && S.teams.find((t) => t.includes(seat))) || [seat];
/** Are these two seats on the same side. */
export const allies = (S, x, y) => x === y || sideOf(S, x).includes(y);
/** The sides of the match: [[seat]] each player alone, or the 2 teams. */
const sides = (S) => S.teams || S.players.map((p) => [p.seat]);
/** Did `seat` win this finished match (alone, or with its team). */
export const wonBy = (over, seat) => !!over && !!seat && (Array.isArray(over.winners) ? over.winners.includes(seat) : over.winner === seat);
const topOf = (stack) => (stack.length ? stack[stack.length - 1] : null);
/** A Pet's card for this match: today's, or (a match begun under rules rev 1 or 2) the card as it was then. */
const dataOf = (S, id) => (S.rev < 3 ? petByIdRev2(id) : S.rev >= RP_RULES_REV ? petById(id) : asOf(petById(id), S.rev));
/** A Pet's card as a match begun on an earlier rev has it: without the powers (and the second form) that came later. */
const AS_OF = new Map();
function asOf(d, rev) {
	if (!d) return d;
	const key = d.id + ':' + rev; if (AS_OF.has(key)) return AS_OF.get(key);
	const cut = (f) => { const o = { ...f }, pw = (f.powers || []).filter((x) => !x.since || x.since <= rev); if (pw.length) o.powers = pw; else delete o.powers; return o; };
	const o = cut(d);
	if (d.alt) { if (d.alt.since > rev) delete o.alt; else o.alt = Object.freeze(cut(d.alt)); }
	AS_OF.set(key, Object.freeze(o));
	return o;
}
const slotColor = (S, pet, k) => { const st = pet.slots[k]; if (st.length) return S.cards[st[st.length - 1]].c; const d = dataOf(S, pet.id); return (pet.f && d.alt ? d.alt : d).c[k]; };
/** The two colors a Pet shows now (the top card on each symbol, or the printed symbol). */
export const colorsOf = (S, uid) => { const p = S.pets[uid]; return [slotColor(S, p, 0), slotColor(S, p, 1)]; };
/** A Pet's true color now: mix() of its two. */
export const trueColor = (S, uid) => { const [a, b] = colorsOf(S, uid); return mix(a, b, S.opts, S.rev); };
/** Where a Pet is: { zone: 'palette' | 'canvas' | 'extra' | 'wiped', spot (palette index or canvas color), top: is it the one showing } */
export function whereIs(S, uid) {
	const pet = S.pets[uid], P = P_(S, pet.owner);
	for (let i = 0; i < PALETTE; i++) { const k = P.palette[i].indexOf(uid); if (k >= 0) return { zone: 'palette', spot: i, top: k === P.palette[i].length - 1 }; }
	for (const c of WHEEL) { const k = S.canvas[c].indexOf(uid); if (k >= 0) return { zone: 'canvas', spot: c, top: k === S.canvas[c].length - 1 }; }
	if (P.extra.includes(uid)) return { zone: 'extra', spot: null, top: false };
	return { zone: 'wiped', spot: null, top: false };
}
/** Is the Pet "in play": the one showing on a Palette spot or a Canvas spot. */
export const inPlay = (S, uid) => { const w = whereIs(S, uid); return (w.zone === 'palette' || w.zone === 'canvas') && w.top; };
/** A player's Pets on the Canvas (the ones showing). */
export const onCanvas = (S, seat) => WHEEL.map((c) => topOf(S.canvas[c])).filter((u) => u && S.pets[u].owner === seat);
/** Every Pet of a player not wiped out. */
export const alivePets = (S, seat) => Object.values(S.pets).filter((p) => p.owner === seat && whereIs(S, p.uid).zone !== 'wiped').map((p) => p.uid);
/** A side's Pets on the Canvas / not wiped out (a seat's own, or its whole team's). */
export const sideOnCanvas = (S, seat) => sideOf(S, seat).flatMap((s) => onCanvas(S, s));
export const sideAlive = (S, seat) => sideOf(S, seat).flatMap((s) => alivePets(S, s));
const sideLive = (S, side) => side.some((s) => !P_(S, s).out);

// ---------------------------------------------------------------- the turn
const ev = (S, e) => { S.log.push({ ...e, n: S.n }); if (S.log.length > 200) S.log.shift(); };
function startTurn(S) {
	const P = curPlayer(S);
	S.used = {};
	if (S.teams && S.tmove) { S.used.moves = +S.tmove; if (S.used.moves >= moveLimit(S)) S.used.move = true; }   // (Tag-Team: the team has moved its 1 Pet this team turn)
	if (PW(S)) {   // (Ice Power and Bamboo Sword last until their owner's next turn)
		for (const k of Object.keys(S.pw.muted)) if (S.pw.muted[k] === P.seat) { delete S.pw.muted[k]; ev(S, { t: 'thaw', seat: k }); }
		for (const k of Object.keys(S.pw.guard)) if (S.pw.guard[k] === P.seat) delete S.pw.guard[k];
		if (S.pw.bar && S.pw.bar[P.seat]) { delete S.pw.bar[P.seat]; if (!Object.keys(S.pw.bar).length) delete S.pw.bar; }   // (Shy Smile: until its owner's next turn)
		if (S.pw.ward && S.pw.ward[P.seat]) { delete S.pw.ward[P.seat]; if (!Object.keys(S.pw.ward).length) delete S.pw.ward; }   // (Flutter By: until its owner's next turn)
		if (S.pw.chill && S.pw.chill.by === P.seat) { delete S.pw.chill; ev(S, { t: 'unchill', seat: P.seat }); }   // (Chill: until its painter's next turn)
		if (S.pw.withdrawn) { for (const u of Object.keys(S.pw.withdrawn)) if (S.pw.withdrawn[u] === P.seat) { delete S.pw.withdrawn[u]; ev(S, { t: 'unwithdraw', uid: u }); } if (!Object.keys(S.pw.withdrawn).length) delete S.pw.withdrawn; }   // (Withdraw, Pebble)
		for (const k of ['bliz', 'beam']) if (S.pw[k] && S.pw[k][P.seat]) { delete S.pw[k][P.seat]; if (!Object.keys(S.pw[k]).length) delete S.pw[k]; ev(S, { t: k === 'bliz' ? 'thawcanvas' : 'beamoff', seat: P.seat }); }   // (Max Blizzard, Sound Beam: until their painter's next turn)
	}
	if (S.opts.tempWipe && P.wiped.length && !noHeal(S)) { for (const u of P.wiped) P.extra.push(u); ev(S, { t: 'healall', seat: P.seat, n: P.wiped.length }); P.wiped = []; }
	// (rules rev 9, the owner: "You lose when you start a turn with no pets in play or extra pets")
	if (S.rev >= 9 && !S.over) {
		const side = S.teams ? sideOf(S, P.seat) : [P.seat];
		if (side.every((s) => noPetsInPlay(S, s))) {
			if (!S.teams) { knockOut(S, P, 'covered'); return; }
			for (const s of side) { const Q = P_(S, s); if (!Q.out) { Q.out = true; ev(S, { t: 'out', seat: s, why: 'covered' }); } }
			const live = S.teams.filter((sd) => sideLive(S, sd));
			if (live.length === 1) finish(S, live[0].find((s) => !P_(S, s).out), 'covered'); else endTurn(S);
			return;
		}
	}
	const fast = PW(S) && S.rev >= 17 && withPower(S, 'fastMode').length ? 2 : 1;   // (Fast Mode, Lava Survivors)
	if (P.deck.length) { for (let n = 0; n < fast && P.deck.length; n++) { P.hand.push(P.deck.pop()); ev(S, { t: 'draw', seat: P.seat }); } }
	else if (S.opts.deckOut) { knockOut(S, P, 'deck'); return; }
	ev(S, { t: 'turn', seat: P.seat, turn: S.turn });
	rainbowWin(S, [P]);   // (the card just drawn may be the sixth color)
}
function endTurn(S) {
	if (S.over) return;
	const live = S.players.filter((p) => !p.out);
	if (!live.length) return;
	if (!live.some((p) => p.deck.length)) { S.late = (S.late || 0) + 1; if (S.late >= LATE_ROUNDS * live.length) { stalemate(S); return; } }
	let i = S.cur;
	do { i = (i + 1) % S.players.length; } while (S.players[i].out);
	S.turn++;   // (every player's turn counts: turn 1 is the first player's)
	if (S.teams && !allies(S, S.players[S.cur].seat, S.players[i].seat)) S.tmove = false;   // (a new team turn: its move is back)
	S.cur = i;
	startTurn(S);
}
function knockOut(S, P, why) {
	if (P.out) return;
	P.out = true;
	ev(S, { t: 'out', seat: P.seat, why });
	const live = sides(S).filter((sd) => sideLive(S, sd));
	if (live.length === 1) finish(S, live[0].find((s) => !P_(S, s).out), why === 'deck' || why === 'covered' ? why : 'wipe');
	else if (!S.over && curPlayer(S) === P) endTurn(S);
}
/** A turn passed with nothing done: once every deck is empty, STALL_ROUNDS rounds of that end the match. */
function stallTick(S) {
	const live = S.players.filter((p) => !p.out);
	if (live.some((p) => p.deck.length)) { S.idle = 0; return; }
	S.idle = (S.idle || 0) + 1;
	if (S.idle >= STALL_ROUNDS * live.length) stalemate(S);
}
function stalemate(S) {
	const live = sides(S).filter((sd) => sideLive(S, sd)).map((sd) => sd.find((s) => !P_(S, s).out));
	const key = (s) => [sideOnCanvas(S, s).length, sideAlive(S, s).length];
	const ranked = live.map((s) => ({ s, k: key(s) })).sort((x, y) => y.k[0] - x.k[0] || y.k[1] - x.k[1]);
	const tie = ranked.length > 1 && ranked[0].k[0] === ranked[1].k[0] && ranked[0].k[1] === ranked[1].k[1];
	ev(S, { t: 'stalemate' });
	finish(S, tie ? null : ranked[0].s, 'stalemate');
}
function finish(S, seat, how) {
	S.over = { winner: seat, how, turn: S.turn };
	if (S.teams) S.over.winners = seat ? sideOf(S, seat).slice() : [];
	S.phase = 'over'; S.pending = null;
	ev(S, { t: 'over', seat, how, ...(S.teams ? { team: seat ? sideOf(S, seat).slice() : [] } : {}) });
}
/** Has anyone won: 3 on the Canvas (the side whose turn it is first), or the last side with Pets. */
/** Rainbow World: the first of these players (in turn order) who holds all 6 rainbow colors with Rainbow Star in play wins. */
function rainbowWin(S, order) {
	if (!PW(S) || S.over) return false;
	for (const P of order) if (!P.out && withPower(S, 'rainbowWorld').some((u) => S.pets[u].owner === P.seat) && WHEEL.every((c) => P.hand.some((x) => S.cards[x].c === c))) { finish(S, P.seat, 'rainbow'); return true; }
	return false;
}
function checkWin(S) {
	if (S.over) return;
	const order = [...S.players.slice(S.cur), ...S.players.slice(0, S.cur)].filter((p) => !p.out);
	for (const P of order) if (sideOnCanvas(S, P.seat).length >= 3) return finish(S, P.seat, 'canvas');
	// Rainbow World (Rainbow Star): "If you have at least 1 red, orange, yellow, green, blue, and purple card in your hand: you win the game!"
	if (rainbowWin(S, order)) return;
	if (S.teams) {   // (a team with no Pets left is out together: its partners leave at once, not turn by turn)
		let why = 'wipe';
		for (const sd of S.teams) {
			if (!sideLive(S, sd)) continue;
			const w = !sideAlive(S, sd[0]).length ? 'wipe' : S.rev === 8 && sd.every((s) => noPetsInPlay(S, s)) ? 'covered' : null;   // (rev 8 only, at once: neither partner has a Pet in play; from rev 9 at a turn's start)
			if (w) { why = w; for (const s of sd) { const P = P_(S, s); if (!P.out) { P.out = true; ev(S, { t: 'out', seat: s, why: w }); } } }
		}
		const live = S.teams.filter((sd) => sideLive(S, sd));
		if (live.length === 1) finish(S, live[0].find((s) => !P_(S, s).out), why);
		else if (curPlayer(S).out) endTurn(S);
		return;
	}
	for (const P of S.players) {
		if (!P.out && !alivePets(S, P.seat).length) knockOut(S, P, 'wipe');
		else if (!P.out && S.rev === 8 && noPetsInPlay(S, P.seat)) knockOut(S, P, 'covered');   // (rev 8 only, at once; from rev 9 at a turn's start: startTurn)
		if (S.over) return;
	}
}

// ---------------------------------------------------------------- moving Pets about
function takeOut(S, uid) {
	const pet = S.pets[uid], P = P_(S, pet.owner);
	for (const st of [...P.palette, ...Object.values(S.canvas)]) { const k = st.indexOf(uid); if (k >= 0) { st.splice(k, 1); return; } }
	const k = P.extra.indexOf(uid); if (k >= 0) P.extra.splice(k, 1);
}
/** A Pet moves from its Palette to Canvas spot c (a Move, or Super Boosters'), and what a move to the Canvas sets off. */
function goCanvas(S, seat, uid, c, more = {}) {
	const under = topOf(S.canvas[c]);
	takeOut(S, uid); putOn(S, S.canvas[c], uid);
	(S.used.moved = S.used.moved || []).push(uid);   // (Death Stare: did it move this turn)
	ev(S, { t: 'move', seat, uid, to: c, ...(under ? { covers: under } : {}), ...more });
	watched(S);   // (Planet Watcher)
	if (powerOn(S, uid, 'littleFootprints') && !S.pw.blocked[c]) { S.pw.blocked[c] = uid; ev(S, { t: 'footprints', uid, spot: c }); }
	if (powerOn(S, uid, 'carCrash')) S.q.push({ key: 'carCrash', name: 'Car Crash', uid, who: S.pets[uid].owner });
	// Boiling Water: "If Blob is on the Canvas and another pet moves to the Canvas: that pet is wiped out." (A Blob the
	// mover has just covered is not in play, so it boils nobody. Any painter's Pet, its own owner's too.)
	if (PW(S)) { const blob = withPower(S, 'boilingWater').find((u) => u !== uid && whereIs(S, u).zone === 'canvas'); if (blob) { ev(S, { t: 'boil', uid: blob, hit: uid }); if (shielded(S, uid)) ev(S, { t: 'saved', uid }); else wipe(S, uid, 'power'); } }
}
/** Back to its own Palette: an open spot, else covering the spot with the fewest Pets. */
/**
 * Put a Pet on a spot's stack. Topow (Crokle): "If another pet tries to cover Crokle: Crokle covers that pet instead":
 * the Pet goes UNDER Crokle (covered: out of play until Crokle moves or is wiped out).
 */
function putOn(S, stack, uid) {
	const top = topOf(stack);
	if (top && top !== uid && PW(S) && powerOn(S, top, 'topow')) { stack.splice(stack.length - 1, 0, uid); ev(S, { t: 'topow', uid: top, under: uid }); return; }
	stack.push(uid);
}
function toPalette(S, uid) {
	const P = P_(S, S.pets[uid].owner), fromCanvas = whereIs(S, uid).zone === 'canvas';
	takeOut(S, uid);
	let i = P.palette.findIndex((st) => !st.length);
	if (i < 0) i = P.palette.reduce((b, st, j) => (st.length < P.palette[b].length ? j : b), 0);
	putOn(S, P.palette[i], uid);
	ev(S, { t: 'back', uid, spot: i });
	if (fromCanvas) watched(S);   // (Planet Watcher)
}
function wipe(S, uid, why) {
	if (fakeOut(S, uid)) return;   // (rules rev 12, Macey)
	if (daylight(S, uid)) return;  // (rules rev 16, Cocororo's golem)
	if (scam(S, uid)) return;      // (rules rev 13, The Scammer)
	const pet = S.pets[uid], P = P_(S, pet.owner);
	const shield = powerOn(S, uid, 'lightningShield'), kept = [];   // (Lightning Shield: its colors are thrown, not scrapped)
	takeOut(S, uid);
	for (const st of pet.slots) { for (const cid of st) (shield ? kept : P_(S, S.cards[cid].owner).scrap).push(cid); st.length = 0; }
	P.wiped.push(uid);
	ev(S, { t: 'wipe', uid, why });
	if (PW(S)) { delete S.pw.hidden[uid]; if (shield && kept.length) S.q.push({ key: 'lightningShield', name: 'Lightning Shield', uid, who: pet.owner, cards: kept.reverse() }); }
	// War-Forged Heart (Skratch): "If a pet is wiped out: draw 2 cards."
	if (PW(S) && S.rev >= 12) for (const k of withPower(S, 'warForgedHeart')) { drawN(S, S.pets[k].owner, 2); ev(S, { t: 'warheart', uid: k }); }
}
/**
 * Fake-Out (Macey): "If Macey is painted and gets wiped out: scrap 1 color from Macey, and she is not wiped out." The color
 * whose going leaves her standing, if one does; else the first. (Scrapping it settles her again: a blend that still wipes her
 * out meets Fake-Out again, while she has a color to lose.) -> true: she was not wiped out.
 */
function fakeOut(S, uid) {
	if (!PW(S) || S.rev < 12 || !powerOn(S, uid, 'fakeOut') || !painted(S, uid)) return false;
	const pet = S.pets[uid], printed = petData(S, uid).c;
	const ks = [0, 1].filter((k) => pet.slots[k].length);
	const after = (k) => { const cs = colorsOf(S, uid), st = pet.slots[k]; cs[k] = st.length > 1 ? S.cards[st[st.length - 2]].c : printed[k]; return mix(cs[0], cs[1], S.opts, S.rev); };
	const k = ks.find((j) => !after(j).wipe) ?? ks[0];
	ev(S, { t: 'fakeout', uid });
	scrapTop(S, uid, k);
	return true;
}
/** Daylight (Cocororo, its golem form): "If Cocororo is wiped out: transform Cocororo instead!" -> true: not wiped out. */
function daylight(S, uid) {
	if (!PW(S) || S.rev < 16 || !powerOn(S, uid, 'daylight')) return false;
	ev(S, { t: 'daylight', uid });
	transform(S, uid);
	return true;
}
/** Stone Guardian (Cocororo's golem): "Your other pets can't be splatted." Force Field (Pebble) comes later. Why no color
 *  of `c` may land on this Pet now (a string), or null. */
function unsplat(S, uid, c) {
	if (!PW(S) || S.rev < 16 || !S.pets[uid]) return null;
	const g = withPower(S, 'stoneGuardian').find((k) => k !== uid && S.pets[k].owner === S.pets[uid].owner);
	if (g) return `${nameOf(S, uid)} can't be splatted (${nameOf(S, g)}'s Stone Guardian)`;
	if (withdrawn(S, uid)) return `${nameOf(S, uid)} can't be splatted until its painter's next turn (Withdraw)`;
	// Force Field (Pebble): "Pets on your Palette can't be splatted by any color, except red." (c unknown: not refused here)
	if (S.rev >= 17 && c && c !== 'R' && whereIs(S, uid).zone === 'palette') { const p = withPower(S, 'forceField').find((k) => S.pets[k].owner === S.pets[uid].owner); if (p) return `${nameOf(S, uid)} can't be splatted by ${COLOR_NAME[c]} (${nameOf(S, p)}'s Force Field: only red)`; }
	return null;
}
/**
 * Lightning (Lighty; the owner, 2026-12-20: "targets" is any throw or power that picks the pet): "If a Rival's pet targets
 * a pet on your Palette: wipe out that Rival's pet." `from` (a Pet) has just thrown at, or picked with a power, Pet `to`.
 */
function struck(S, from, to, zone) {
	if (!PW(S) || S.rev < 16 || !from || !S.pets[from] || !S.pets[to] || !notWiped(S, from)) return;
	if ((zone || whereIs(S, to).zone) !== 'palette' || allies(S, S.pets[from].owner, S.pets[to].owner)) return;
	const lighty = withPower(S, 'lightningLighty').find((k) => allies(S, S.pets[k].owner, S.pets[to].owner));
	if (!lighty) return;
	ev(S, { t: 'lightning', uid: lighty, hit: from, at: to });
	if (shielded(S, from)) ev(S, { t: 'saved', uid: from }); else wipe(S, from, 'power');
}
/**
 * Blox Fruits Rolex (The Scammer): "If The Scammer is wiped out: swap him with a Rival's Extra Pet. (If no Rivals have any
 * Extra Pets, this power does nothing.)" He leaves play, his colors scrapped, and waits for his painter's choice (the power,
 * queued); the swap is done there. -> true: he is not wiped out (now).
 */
function scam(S, uid) {
	if (!PW(S) || S.rev < 13 || !powerOn(S, uid, 'bloxFruitsRolex')) return false;
	const owner = S.pets[uid].owner;
	if (!rivalsOf(S, owner).some((r) => P_(S, r).extra.length)) return false;
	// (rev 14: where he stood, for the Pet he is traded for: the spot and his place in its stack)
	const w = whereIs(S, uid), st = w.zone === 'palette' ? P_(S, owner).palette[w.spot] : w.zone === 'canvas' ? S.canvas[w.spot] : null;
	const at = st ? { zone: w.zone, spot: w.spot, k: st.indexOf(uid) } : 1;
	takeOut(S, uid);
	for (const st of S.pets[uid].slots) { for (const cid of st) P_(S, S.cards[cid].owner).scrap.push(cid); st.length = 0; }
	(S.pw.limbo = S.pw.limbo || {})[uid] = at;
	ev(S, { t: 'scam', uid });
	S.q.push({ key: 'bloxFruitsRolex', name: 'Blox Fruits Rolex', uid, who: owner });
	return true;
}
/** A Pet moved to or from the Canvas. Planet Watcher (Pom-Pow): "If a pet moves to or from the Canvas: draw 1 card." */
function watched(S) {
	if (!PW(S) || S.rev < 13) return;
	for (const k of withPower(S, 'planetWatcher')) { drawN(S, S.pets[k].owner, 1); ev(S, { t: 'watch', uid: k }); }
}
/** Lava Paint (Roller VStar): "If a pet gets painted with red: that pet is wiped out." After a paint of color c on uid. */
function lavaPaint(S, uid, c) {
	if (!PW(S) || S.rev < 13 || c !== 'R' || !notWiped(S, uid) || !withPower(S, 'lavaPaint').length) return;
	ev(S, { t: 'lavapaint', uid });
	if (shielded(S, uid)) ev(S, { t: 'saved', uid }); else wipe(S, uid, 'power');
}
/** Chill (Fuzzybear): "Other pets have no powers until your next turn." Is this Pet chilled now? */
const chilled = (S, uid) => PW(S) && S.rev >= 12 && !!S.pw.chill && S.pw.chill.uid !== uid;
/**
 * A power moves Pet u off the Canvas (Blowboom, Throw Hands, Car Crash ...). Small but Mighty (Mimifly): "If a Rival's pet
 * moves Mimifly off the canvas: that pet is wiped out."
 */
function pushOff(S, actor, u) {
	const mighty = PW(S) && S.rev >= 12 && actor && actor !== u && powerOn(S, u, 'smallButMighty') && !allies(S, S.pets[actor].owner, S.pets[u].owner);
	toPalette(S, u);
	if (mighty && notWiped(S, actor)) { ev(S, { t: 'mighty', uid: u, hit: actor }); if (shielded(S, actor)) ev(S, { t: 'saved', uid: actor }); else wipe(S, actor, 'power'); }
}
/** Is this Pet the color c now? An "either" Pet (2 secondaries) is both of its colors, until it is on the Canvas: then it
 *  is its spot's. */
export function isColor(S, uid, c) {
	const m = trueColor(S, uid);
	if (m.cs.length < 2) return m.c === c;
	const w = whereIs(S, uid);
	return w.zone === 'canvas' ? w.spot === c : m.cs.includes(c);
}
/** A Pet's colors changed: is it wiped out, and if it is on the Canvas, where does it go now. `prefer`: the color just
 *  laid on it (an "either" Pet that must shift goes to that one's spot when it can). */
function settle(S, uid, prefer) {
	const m = trueColor(S, uid), w = whereIs(S, uid);
	if (m.wipe) {
		if (lastAct(S, uid)) return;   // (rev 10: its power first; the wipe-out when that is done: resolve)
		if (!shielded(S, uid)) { wipe(S, uid, 'opposites'); return; }
		ev(S, { t: 'saved', uid });
	}
	if (w.zone !== 'canvas') return;
	if (m.cs.includes(w.spot)) return;
	if (stuck(S, uid)) { ev(S, { t: 'stuck', uid }); return; }   // (Sticky Caramel: it stays on its spot)
	const open = m.cs.filter((c) => !blockedFor(S, c, uid)), to = open.includes(prefer) ? prefer : open[0];
	if (to) { takeOut(S, uid); putOn(S, S.canvas[to], uid); ev(S, { t: 'shift', uid, from: w.spot, to }); }
	else toPalette(S, uid);
}

// ---------------------------------------------------------------- Pet Powers (the full game: opts.powers)
// The rulebook: a power has a name, an effect, a TYPE and a COLOR BANNER; it is on while its Pet is the banner's BLEND:
// both of its swatches, exactly (Saffron: one orange and one yellow; the maker, 2026-12-08)
// (no banner: always on). QUICK powers go off once, when the Pet BECOMES that color; CONSTANT powers last while it is;
// IF/THEN powers act each time their cause happens. pets.js has the sheet's banners and types where it gives them, and
// this game's assumptions where it does not (`assumed`; tools/rainbowpets_gen_pets.mjs). This engine's readings, where the rulebook is silent:
//   * only a Pet IN PLAY (showing on a Palette or the Canvas) has its powers; one that comes back into play with the
//     banner's color goes off again. A Pet already the color at the start does not go off.
//   * a power's choices are its owner's (on anyone's turn): the match waits on S.choice, answered { t: 'choose', i }.
//     Powers that go off together resolve in turn, oldest first. "Your Pets" are the Pet owner's.
//   * "at any time" (Shadow Sneak, Fly Around) is: on your turn, once a turn for each such Pet, without using your Move.
//   * a power's throws (Sushi Bomb, Lightning Shield) can be stopped by a Newspaper (from rev 7); Darkness, Earth Protector,
//     Upstander, Electric Force Field and Sunny Day apply to them as to any throw.
//   * "can't be wiped out": opposite colors do not wipe it; on the Canvas it goes back to its Palette (no Canvas color).
const PW = (S) => !!(S.opts.powers && S.pw);
/** A Pet's card as it is now: its printed side, or (transformed) its other form. */
export const petData = (S, uid) => { const p = S.pets[uid], d = dataOf(S, p.id); return p.f && d.alt ? d.alt : d; };
const powerOf = (S, uid, key) => (petData(S, uid).powers || []).find((p) => p.key === key) || null;
/** Is this Pet's power on now: powers played, the Pet in play, its owner's Pets not frozen, the Pet the banner's color. */
export function powerOn(S, uid, key) {
	if (!PW(S) || !S.pets[uid]) return false;
	const p = powerOf(S, uid, key);
	if (!p || S.pw.muted[S.pets[uid].owner] || !inPlay(S, uid) || chilled(S, uid)) return false;
	return bannerOn(S, uid, p);
}
/** Is the Pet what this power's banner asks: no banner, always; a BLEND ('OY'), its two swatches exactly, either way
 *  round; (rules rev 1 and 2) one color, the Pet's true color. */
function bannerOn(S, uid, p) {
	if (!p.banner) return true;
	if (p.banner.length === 1) return isColor(S, uid, p.banner);
	const [a, b] = colorsOf(S, uid); return blendKey(a, b) === p.banner;
}
const withPower = (S, key) => Object.keys(S.pets).filter((u) => powerOf(S, u, key) && powerOn(S, u, key));
/**
 * A LAST ACT (rules rev 10): this Pet has just become a wipe-out blend that is also the banner of one of its Quick powers
 * (Omni's Destruction, black + white). The power is queued (marked `doom`) and the Pet is wiped out once it is done
 * (resolve). -> true when it was queued, or already is.
 */
function lastAct(S, uid) {
	if (!PW(S) || S.rev < 10 || !inPlay(S, uid)) return false;
	const owner = S.pets[uid].owner;
	if (S.pw.muted[owner] || P_(S, owner).out || chilled(S, uid)) return false;
	if (S.q.some((e) => e.uid === uid && e.doom)) return true;
	const pw = petData(S, uid).powers || [], [a, b] = colorsOf(S, uid), k = pw.findIndex((p) => p.type === 'quick' && p.banner === blendKey(a, b));
	if (k < 0) return false;
	S.pw.prev[uid] = (S.pw.prev[uid] || 0) | (1 << k);   // (so sweep does not set it off a second time)
	S.q.push({ key: pw[k].key, name: pw[k].name, uid, who: owner, doom: true });
	return true;
}
/** After a last act: the Pet is wiped out, if its blend still wipes it out (or it is saved). */
function doom(S, uid) {
	if (!notWiped(S, uid) || !trueColor(S, uid).wipe) return;
	if (shielded(S, uid)) ev(S, { t: 'saved', uid }); else wipe(S, uid, 'opposites');
}
/** Bad Vibes (Bad Evening): "Pets can't be healed." */
const noHeal = (S) => PW(S) && S.rev >= 10 && withPower(S, 'badVibes').length > 0;
/** Sticky Caramel (Fireball Mushy): "Your pets can't be moved off the Canvas (unless they are wiped out)." */
const stuck = (S, uid) => (PW(S) && S.rev >= 10 && whereIs(S, uid).zone === 'canvas' && withPower(S, 'stickyCaramel').some((f) => allies(S, S.pets[f].owner, S.pets[uid].owner))) || withdrawn(S, uid);
/** Withdraw (Pebble): "Pebble can't be splatted, painted, moved, or wiped out until your next turn." */
const withdrawn = (S, uid) => PW(S) && S.rev >= 17 && !!S.pw.withdrawn && !!S.pw.withdrawn[uid];
/** Shrink the Lava! (Lava Survivors): is Canvas spot c lava now (picked while its power is on)? */
const lavaSpot = (S, c) => PW(S) && S.rev >= 17 && !!S.pw.lava && Object.keys(S.pw.lava).some((u) => S.pw.lava[u].includes(c) && powerOn(S, u, 'shrinkTheLava'));
/** Midnight Mischief marked this Pet: "that pet can only throw colors at its teammates for the rest of the game". */
const mischiefOf = (S, uid) => PW(S) && !!(S.pw.mischief && S.pw.mischief[uid]);
/** Flower Shield on a whole painter: "Rival pets can't make you or your pets scrap any cards." */
const flowerSeat = (S, by, seat) => PW(S) && !allies(S, by, seat) && withPower(S, 'flowerShield').some((f) => allies(S, S.pets[f].owner, seat));
const WARM = ['R', 'O', 'Y'];
const throwable = (S, c) => c !== 'N' && (!PW(S) || WARM.includes(c) || !withPower(S, 'sunnyDay').length);
/** Sweet Scent (Flowerbun on the Canvas): 2 Moves a turn. */
const moveLimit = (S) => (PW(S) && withPower(S, 'sweetScent').some((u) => whereIs(S, u).zone === 'canvas') ? 2 : 1);
const painted = (S, uid) => S.pets[uid].slots.some((st) => st.length > 0);
// (Petal Fly: "If Palee is painted: she can move to the Canvas at any time, if possible", read as Shadow Sneak is)
const freeMove = (S, uid) => PW(S) && (powerOn(S, uid, 'shadowSneak') || powerOn(S, uid, 'flyAround') || (powerOn(S, uid, 'petalFly') && painted(S, uid))) && !(S.used.free || []).includes(uid);
/** Flower Shield (Sunshine Poppy): "Rival pets can't make you or your pets scrap any cards." Is `uid` kept from a power of `seat`'s? */
const flowered = (S, seat, uid) => PW(S) && !allies(S, seat, S.pets[uid].owner) && withPower(S, 'flowerShield').some((f) => allies(S, S.pets[f].owner, S.pets[uid].owner));
const blockedFor = (S, spot, uid) => PW(S) && ((!!S.pw.blocked[spot] && S.pw.blocked[spot] !== uid) || lavaSpot(S, spot));
/** Can't this Pet be wiped out now. */
function shielded(S, uid, butThud = false) {
	if (!PW(S)) return false;
	if (S.pw.noWipe || S.pw.guard[uid] || withPower(S, 'healthCare').length) return true;
	if (S.rev >= 10 && withPower(S, 'joyToTheWorld').length) return true;   // (Good Morning: "Pets can't be wiped out.")
	if (!butThud && powerOn(S, uid, 'thud')) return true;   // (Rockball: "can only be wiped out by being splatted with orange": land())
	if (powerOn(S, uid, 'eggShell') && whereIs(S, uid).zone === 'palette') return true;
	if (withdrawn(S, uid)) return true;   // (Withdraw, Pebble)
	const pet = S.pets[uid];
	return pet.slots.some((st) => st.some((c) => S.cards[c].c === 'K')) && withPower(S, 'darkStarPattern').some((u) => S.pets[u].owner === pet.owner);
}
/** Why `seat` (a Rival) may not target this Pet (a string), or null. splat: a throw (Earth Protector stops splats only). */
function guardedFrom(S, seat, uid, splat = true) {
	if (!PW(S)) return null;
	const owner = S.pets[uid].owner, nm = petData(S, uid).name;
	if (allies(S, seat, owner)) return null;
	if (powerOn(S, uid, 'darkness') && !S.pets[uid].slots[0].length && !S.pets[uid].slots[1].length) return `${nm} can't be targeted by Rival Pets while it is not painted (Darkness)`;
	if (splat && withPower(S, 'earthProtector').some((u) => u !== uid && S.pets[u].owner === owner && whereIs(S, u).zone === 'canvas')) return `${nm} can't be splatted by Rival Pets (Earth Protector)`;
	return null;
}
/** Upstander: a Rival's throw at one of Narwhey's owner's other Pets goes at Narwhey instead. */
function redirect(S, seat, to) {
	if (!PW(S)) return to;
	const owner = S.pets[to].owner;
	if (allies(S, seat, owner)) return to;
	const n = withPower(S, 'upstander').find((u) => u !== to && S.pets[u].owner === owner);
	if (!n) return to;
	ev(S, { t: 'upstander', uid: n, from: to });
	return n;
}
function transform(S, uid) {
	const pet = S.pets[uid], d = dataOf(S, pet.id);
	if (!d.alt || (pet.f && S.rev < 6)) return;
	for (const st of pet.slots) { for (const cid of st) P_(S, S.cards[cid].owner).scrap.push(cid); st.length = 0; }
	const back = !!pet.f;   // (Coast is Clear: Rockball is Furball again)
	if (back) delete pet.f; else pet.f = 1;
	S.pw.prev[uid] = 0;
	ev(S, { t: 'transform', uid, from: back ? d.alt.name : d.name, to: back ? d.name : d.alt.name });
	settle(S, uid);
}
/** After anything happened: hidden Pets uncovered are revealed; a Pet that BECAME a Quick power's color sets it off. */
function sweep(S, prime = false) {
	if (!PW(S) || S.over) return;
	for (const u of Object.keys(S.pw.hidden)) {
		const w = whereIs(S, u);
		if (w.zone === 'wiped' || w.zone === 'extra') delete S.pw.hidden[u];
		else if (w.top) {
			delete S.pw.hidden[u]; ev(S, { t: 'reveal', uid: u }); settle(S, u);
			// Moonlight (Cocororo): "If Cocororo is revealed: transform Cocororo!"
			if (S.rev >= 16 && powerOn(S, u, 'moonlight')) S.q.push({ key: 'moonlight', name: 'Moonlight', uid: u, who: S.pets[u].owner });
		}
	}
	const tops = WHEEL.map((c) => topOf(S.canvas[c])).filter(Boolean);
	for (const u of Object.keys(S.pets)) {
		const pw = petData(S, u).powers; if (!pw) continue;
		const ip = inPlay(S, u), owner = S.pets[u].owner;
		let now = 0; pw.forEach((p, k) => { if (ip && bannerOn(S, u, p)) now |= 1 << k; });
		const was = S.pw.prev[u] || 0; S.pw.prev[u] = now;
		if (S.rev >= 17) {
			// Explore (Frogonot): "If Frogonot moves: ..." -- its place changed while it stayed in play
			if (powerOf(S, u, 'explore')) { const w = whereIs(S, u), at = ip ? w.zone + ':' + w.spot : '', had = (S.pw.at || {})[u]; (S.pw.at = S.pw.at || {})[u] = at; if (!prime && at && had && had !== at && powerOn(S, u, 'explore')) S.q.push({ key: 'explore', name: 'Explore', uid: u, who: owner }); }
			// Shrink the Lava! (Lava Survivors): picked when it comes on; gone when it goes off
			const kl = pw.findIndex((p) => p.key === 'shrinkTheLava');
			if (kl >= 0) { if (!(now & (1 << kl)) && S.pw.lava && S.pw.lava[u]) { delete S.pw.lava[u]; if (!Object.keys(S.pw.lava).length) delete S.pw.lava; ev(S, { t: 'lavaoff', uid: u }); } else if (!prime && (now & (1 << kl)) && !(was & (1 << kl)) && !S.pw.muted[owner] && !chilled(S, u)) S.q.push({ key: 'shrinkTheLava', name: 'Shrink the Lava!', uid: u, who: owner }); }
		}
		if (prime || S.pw.muted[owner] || P_(S, owner).out || chilled(S, u)) continue;
		pw.forEach((p, k) => { if (p.type === 'quick' && (now & (1 << k)) && !(was & (1 << k))) S.q.push({ key: p.key, name: p.name, uid: u, who: owner }); });
		if (powerOf(S, u, 'secretDance')) {   // (If Fuki BECOMES the only Pet on the Canvas)
			const alone = tops.length === 1 && tops[0] === u && powerOn(S, u, 'secretDance');
			if (alone && !S.pw.alone[u]) S.q.push({ key: 'secretDance', name: 'Secret Dance', uid: u, who: owner });
			S.pw.alone[u] = alone;
		}
	}
}
/** RULES REV 18 (the maker, Dan, 2026-12-21, on Chicky's Ice Power and Fuki's Hide, printed in the Pet's own colors: "my
 * original thought with those powers was that the Pets would essentially 'turn that color' when they come into play. So
 * basically at the start of the game if they're on your Palette, or upon hitting the Palette if they're in your extra pets
 * zone"). A Pet coming from the extra zone already sets its power off as it lands (it becomes the color there). At the
 * start, every Pet on a Palette whose Quick banner is on sets it off, the first painter's first and then round the table,
 * once the first turn has begun (so a power lasting "until your next turn" lasts a full round). */
function startingPowers(S) {
	const n = S.players.length;
	for (let i = 0; i < n; i++) {
		const P = S.players[(S.cur + i) % n];
		for (const st of P.palette) {
			const u = topOf(st); if (!u) continue;
			const pw = petData(S, u).powers || [];
			pw.forEach((p, k) => { if (p.type === 'quick' && (S.pw.prev[u] & (1 << k))) S.q.push({ key: p.key, name: p.name, uid: u, who: P.seat }); });
		}
	}
	if (S.q.length) { resolve(S); checkWin(S); }
}
/** RULES REV 19 (the maker, 2026-12-24): GAME START. Announced; then every Pet in play is checked, the first painter's
 * first and round the table: its blend, then its wipe-out (The Scammer, printed black + white). Its powers (Blox Fruits
 * Rolex among them, queued by the wipe-out) go off with startingPowers once the first turn has begun. */
function gameStart(S) {
	ev(S, { t: 'gamestart' });
	const n = S.players.length;
	for (let i = 0; i < n; i++) for (const st of S.players[(S.cur + i) % n].palette) { const u = topOf(st); if (u && inPlay(S, u)) settle(S, u); }
	checkWin(S);
}
/** Resolve the powers waiting, oldest first, until one needs its owner's choice. */
function resolve(S) {
	for (let g = 0; g < 300 && PW(S) && !S.over && !S.pending && !S.choice && S.q.length; g++) {
		const e = S.q[0];
		if (P_(S, e.who).out) { S.q.shift(); if (e.doom) doom(S, e.uid); limboOut(S, e.uid); continue; }
		// Sound Beam (Umber): "Until your next turn, the next power a Rival's pet tries to use does not work."
		const beam = !e.said && S.pw.beam && Object.keys(S.pw.beam).find((s) => !allies(S, s, e.who));
		if (beam) {
			delete S.pw.beam[beam]; if (!Object.keys(S.pw.beam).length) delete S.pw.beam;
			ev(S, { t: 'beamed', uid: e.uid, seat: e.who, name: e.name, by: beam });
			S.q.shift(); if (e.doom) doom(S, e.uid); limboOut(S, e.uid);
			sweep(S); checkWin(S); continue;
		}
		if (!e.said) { e.said = 1; ev(S, { t: 'power', uid: e.uid, seat: e.who, name: e.name }); }
		const hit = 'pick' in e ? pickedPet(S, e.pick) : null, hitZone = hit ? whereIs(S, hit).zone : null;
		const ask = EFFECT[e.key] ? EFFECT[e.key](S, e) : null;
		if (hit) struck(S, e.uid, hit, hitZone);   // (Lighty: a power that picked a Pet on her Palette)
		if (S.pending) return;   // (it threw a color and a Newspaper may answer: the power goes on when the throw is settled)
		if (ask) { S.choice = { seat: e.who, uid: e.uid, name: e.name, prompt: ask.prompt, opts: ask.opts }; return; }
		S.q.shift();
		if (e.doom) doom(S, e.uid);   // (a last act: now the wipe-out)
		sweep(S); checkWin(S);
	}
}
/** After an action: powers set off, resolved, and the Move count against Sweet Scent's limit. */
function post(S) {
	if (!PW(S)) return;
	sweep(S); resolve(S); checkWin(S);
	if (S.over) return;
	if ((S.used.moves || 0) >= moveLimit(S)) S.used.move = true; else delete S.used.move;
}

// (the effects: each EFFECT(S, e) -> null when done, or { prompt, opts: [{ label, v }] } to ask e.who; the answer comes
// back as e.pick and the effect is called again. e keeps its own progress.)
const nameOf = (S, uid) => petData(S, uid).name;
const petLabel = (S, uid) => `${nameOf(S, uid)} (${P_(S, S.pets[uid].owner).name})`;
const SYM = ['left swatch', 'right swatch'];   // (the maker's word for 1 color on a Pet, 2026-12-08)
const topC = (S, uid, k) => COLOR_NAME[S.cards[topOf(S.pets[uid].slots[k])].c];
const take = (e) => { const v = e.pick; delete e.pick; return v; };
/** The Pet a power's answer picks, if it picks one (a Pet's id, or { uid, ... }). */
const pickedPet = (S, v) => (typeof v === 'string' && S.pets[v] ? v : v && typeof v === 'object' && typeof v.uid === 'string' && S.pets[v.uid] ? v.uid : null);
const ask = (prompt, opts, skip) => (opts.length ? { prompt, opts: skip ? [...opts, { label: skip, v: null }] : opts } : null);
/**
 * NO PETS IN PLAY (rules rev 8, the maker): none of this painter's Pets is showing on their Palette or the Canvas, and they
 * have no Extra Pet to bring in. (A Pet hidden by its own Hide Away still counts as in play.) Wiped-out Pets are another
 * rule (alivePets).
 */
function noPetsInPlay(S, seat) {
	if (S.rev < 8) return false;
	const P = P_(S, seat);
	if (P.extra.length) return false;
	return !Object.keys(S.pets).some((u) => S.pets[u].owner === seat && (inPlay(S, u) || (S.pw && S.pw.hidden && S.pw.hidden[u] && ['palette', 'canvas'].includes(whereIs(S, u).zone))));
}
const ownInPlay = (S, seat) => Object.keys(S.pets).filter((u) => S.pets[u].owner === seat && inPlay(S, u));
const allInPlay = (S) => Object.keys(S.pets).filter((u) => inPlay(S, u));
const notWiped = (S, uid) => whereIs(S, uid).zone !== 'wiped';
function drawN(S, seat, n) { const P = P_(S, seat); let k = 0; for (; k < n && P.deck.length; k++) P.hand.push(P.deck.pop()); ev(S, { t: 'pdraw', seat, k }); }
function shuffleDeck(S, seat) { const r = makeRng(0).at(S.rng), D = P_(S, seat).deck; for (let j = D.length - 1; j > 0; j--) { const x = Math.floor(r() * (j + 1)); [D[j], D[x]] = [D[x], D[j]]; } S.rng = r.state(); }
function paintWith(S, seat, v, from) {   // (a power's painting: a card from the hand or the deck onto a Pet in play)
	const P = P_(S, seat), src = from === 'deck' ? P.deck : P.hand;
	if (!v || !src.includes(v.card) || !inPlay(S, v.uid) || barred(S, seat, S.cards[v.card].c) || withdrawn(S, v.uid)) return;
	src.splice(src.indexOf(v.card), 1);
	S.pets[v.uid].slots[v.slot].push(v.card);
	ev(S, { t: 'paint', seat, uid: v.uid, slot: v.slot, c: S.cards[v.card].c, power: true });
	settle(S, v.uid, S.cards[v.card].c);
	lavaPaint(S, v.uid, S.cards[v.card].c);
}
function paintOpts(S, seat, pets, from = 'hand', colors = COLORS) {
	const P = P_(S, seat), seen = new Set(), out = [];
	for (const cid of from === 'deck' ? P.deck : P.hand) {
		const c = S.cards[cid].c;
		if (c === 'N' || !colors.includes(c) || seen.has(c) || barred(S, seat, c)) continue;
		seen.add(c);
		for (const u of pets) if (inPlay(S, u) && !withdrawn(S, u)) for (const k of [0, 1]) out.push({ label: `${COLOR_NAME[c]}${from === 'deck' ? ' from your deck' : ''} on ${petLabel(S, u)}, ${SYM[k]}`, v: { card: cid, uid: u, slot: k } });
	}
	return out;
}
function scrapTop(S, uid, k) { const cid = S.pets[uid].slots[k].pop(); if (!cid) return; P_(S, S.cards[cid].owner).scrap.push(cid); ev(S, { t: 'scrap', uid, c: S.cards[cid].c }); settle(S, uid); }
const scrapOpts = (S, pets) => pets.flatMap((u) => [0, 1].filter((k) => S.pets[u].slots[k].length).map((k) => ({ label: `${topC(S, u, k)} off ${petLabel(S, u)}, ${SYM[k]}`, v: { uid: u, slot: k } })));
function healPet(S, uid) { const O = P_(S, S.pets[uid].owner), i = O.wiped.indexOf(uid); if (i < 0) return; if (noHeal(S)) { ev(S, { t: 'noheal', uid }); return; } O.wiped.splice(i, 1); O.extra.push(uid); ev(S, { t: 'heal', uid }); }
function healOne(S, e) {
	if ('pick' in e) { const u = take(e); if (u) healPet(S, u); return null; }
	if (S.rev >= 7) {   // (the maker, 2026-12-09: any painter's wiped-out Pet. Only your own side's is healed without asking.)
		const all = S.players.filter((Q) => !Q.out).flatMap((Q) => Q.wiped);
		if (all.length === 1 && allies(S, e.who, S.pets[all[0]].owner)) { healPet(S, all[0]); return null; }
		return ask('Heal which wiped-out Pet?', all.map((u) => ({ label: petLabel(S, u), v: u })), 'None');
	}
	const w = P_(S, e.who).wiped;
	if (w.length === 1) { healPet(S, w[0]); return null; }
	return ask('Heal which of your wiped-out Pets?', w.map((u) => ({ label: nameOf(S, u), v: u })));
}
const healAll = (S, seat) => { for (const u of P_(S, seat).wiped.slice()) healPet(S, u); };
const throwOpts = (S, seat, from, c) => allInPlay(S).filter((u) => u !== from && !guardedFrom(S, seat, u) && !unsplat(S, u, c) && !(mischiefOf(S, from) && !allies(S, S.pets[from].owner, S.pets[u].owner))).flatMap((u) => [0, 1].map((k) => ({ label: `at ${petLabel(S, u)}, ${SYM[k]}`, v: { uid: u, slot: k } })));
function powerThrow(S, seat, from, cid, to, k) {
	if (!inPlay(S, to) || !throwable(S, S.cards[cid].c)) { P_(S, S.cards[cid].owner).scrap.push(cid); return; }
	to = redirect(S, seat, to);
	if (wardOf(S, S.pets[to].owner) === S.cards[cid].c) { P_(S, S.cards[cid].owner).scrap.push(cid); ev(S, { t: 'warded', uid: to, c: S.cards[cid].c }); return; }   // (Flutter By)
	if (unsplat(S, to, S.cards[cid].c)) { P_(S, S.cards[cid].owner).scrap.push(cid); ev(S, { t: 'stone', uid: to, c: S.cards[cid].c }); return; }   // (Stone Guardian)
	ev(S, { t: 'throw', seat, uid: from, to, toSlot: k, c: S.cards[cid].c, power: true });
	struck(S, from, to);   // (Lighty)
	if (S.rev >= 7) {   // (the maker, 2026-12-09: a Newspaper can answer a color a power throws, too)
		const asked = paperHolders(S, seat);
		if (asked.length) { S.pending = { by: seat, card: cid, to, toSlot: k, ask: asked, ...(from ? { from } : {}) }; S.phase = 'react'; return; }
	}
	land(S, cid, to, k, from);
}
/** Who is asked about a Newspaper when `seat` throws: everyone else holding one, in turn order from the painter whose turn it is. */
function paperHolders(S, seat) {
	const out = [];
	for (let k = 1; k <= S.players.length; k++) { const Q = S.players[(S.cur + k) % S.players.length]; if (!Q.out && Q.seat !== seat && Q.hand.some((x) => S.cards[x].c === 'N')) out.push(Q.seat); }
	return out;
}
const rivalsOf = (S, seat) => S.players.filter((Q) => !Q.out && !allies(S, seat, Q.seat)).map((Q) => Q.seat);
function pickRival(S, e, prompt, then) {
	if ('pick' in e) { const r = take(e); if (r) then(r); return null; }
	const rs = rivalsOf(S, e.who);
	if (rs.length === 1) { then(rs[0]); return null; }
	return ask(prompt, rs.map((s) => ({ label: P_(S, s).name, v: s })));
}
function bestSlot(S, uid, c) {   // (Bubble Charge: each card goes where it does least harm)
	const val = (k) => { const cs = colorsOf(S, uid); cs[k] = c; const m = mix(cs[0], cs[1], S.opts, S.rev); return m.wipe ? -1 : m.cs.length ? 1 : 0; };
	return val(1) > val(0) ? 1 : 0;
}
function stackOf(S, uid) { const P = P_(S, S.pets[uid].owner); return [...P.palette, ...WHEEL.map((c) => S.canvas[c])].find((st) => st.includes(uid)) || null; }
/** A power that paints with a color out of its painter's scrap pile: which color, then which Pet and symbol. */
function fromScrap(S, e, pets) {
	const P = P_(S, e.who);
	if (e.card == null) {
		if (!('pick' in e)) { const seen = new Set(), o = []; for (const cid of P.scrap) { const c = S.cards[cid].c; if (c === 'N' || seen.has(c)) continue; seen.add(c); o.push({ label: COLOR_NAME[c], v: cid }); } return ask(`${e.name}: take which color from your scrap pile?`, o, 'None'); }
		const cid = take(e); if (!cid || !P.scrap.includes(cid)) return null;
		e.card = cid;
		return ask(`${e.name}: paint with the ${COLOR_NAME[S.cards[cid].c]}`, pets.filter((u) => inPlay(S, u)).flatMap((u) => [0, 1].map((k) => ({ label: `${petLabel(S, u)}, ${SYM[k]}`, v: { uid: u, slot: k } }))), 'None');
	}
	const v = take(e), cid = e.card;
	if (v && P.scrap.includes(cid) && inPlay(S, v.uid)) { P.scrap.splice(P.scrap.indexOf(cid), 1); S.pets[v.uid].slots[v.slot].push(cid); ev(S, { t: 'paint', seat: e.who, uid: v.uid, slot: v.slot, c: S.cards[cid].c, power: true }); settle(S, v.uid, S.cards[cid].c); lavaPaint(S, v.uid, S.cards[cid].c); }
	return null;
}
const transformStep = (S, e) => { if (notWiped(S, e.uid)) transform(S, e.uid); return null; };
/** Flutter By: the color this player's Pets can't be splatted by now, or null. */
const wardOf = (S, seat) => (PW(S) && S.pw.ward && S.pw.ward[seat]) || null;
/** Shy Smile: may `seat` not paint with color c now (a Rival of theirs drew and showed it)? */
const barred = (S, seat, c) => PW(S) && ((!!S.pw.bar && Object.keys(S.pw.bar).some((k) => S.pw.bar[k] === c && !allies(S, k, seat))) || cursed(S, seat, c));
/** Creepy Tea Fireworks (Dark Fuzzybear): this painter can't paint with color c for the rest of the game. */
const cursed = (S, seat, c) => PW(S) && !!S.pw.curse && (S.pw.curse[seat] || []).includes(c);
/** The Pets showing on the Canvas (the top of each spot). */
const canvasTops = (S) => WHEEL.map((c) => topOf(S.canvas[c])).filter(Boolean);
const EFFECT = {
	healingSting: healOne, healingPowers: healOne, flyingFriend: healOne,
	// (Furball) "Draw 1 card and reveal it. Your Rivals can't paint with that color until your next turn."
	shySmile: (S, e) => {
		const P = P_(S, e.who); if (!P.deck.length) return null;
		const c = S.cards[topOf(P.deck)].c; drawN(S, e.who, 1);
		ev(S, { t: 'show', seat: e.who, c, name: 'Shy Smile' });
		if (c !== 'N') (S.pw.bar = S.pw.bar || {})[e.who] = c;
		return null;
	},
	rockStar: (S, e) => transformStep(S, e), coastIsClear: (S, e) => transformStep(S, e),
	// (Baaz) "Move 1 pet off the Canvas. If that pet has any color cards on it, it is wiped out."
	throwHands: (S, e) => {
		if ('pick' in e) {
			const u = take(e);
			if (u && whereIs(S, u).zone === 'canvas' && !stuck(S, u)) { ev(S, { t: 'shove', uid: e.uid, hit: u }); if (painted(S, u) && !shielded(S, u)) wipe(S, u, 'power'); else { if (painted(S, u)) ev(S, { t: 'saved', uid: u }); pushOff(S, e.uid, u); } }
			return null;
		}
		return ask('Throw Hands: move which Pet off the Canvas?', canvasTops(S).filter((u) => !guardedFrom(S, e.who, u, false) && !stuck(S, u)).map((u) => ({ label: petLabel(S, u) + (painted(S, u) ? ' (painted: wiped out)' : ''), v: u })), 'None');
	},
	// (Baaz) "If Baaz moves to the Canvas: move 1 other pet off the Canvas."
	carCrash: (S, e) => {
		if ('pick' in e) { const u = take(e); if (u && whereIs(S, u).zone === 'canvas' && !stuck(S, u)) { ev(S, { t: 'shove', uid: e.uid, hit: u }); pushOff(S, e.uid, u); } return null; }
		return ask('Car Crash: move which other Pet off the Canvas?', canvasTops(S).filter((u) => u !== e.uid && !guardedFrom(S, e.who, u, false) && !stuck(S, u)).map((u) => ({ label: petLabel(S, u), v: u })), 'None');
	},
	// (Crinkle) "Choose 2 pets. They swap colors with each other." The Color Cards on them change places, symbol for symbol.
	switchmo: (S, e) => {
		const pets = () => allInPlay(S).filter((u) => !guardedFrom(S, e.who, u, false));
		if (!e.first) {
			if (!('pick' in e)) return ask('Switchmo: swap the colors of which Pet...', pets().map((u) => ({ label: petLabel(S, u), v: u })), 'None');
			e.first = take(e); if (!e.first) return null;
			return ask(`Switchmo: ...with which other Pet? (${nameOf(S, e.first)})`, pets().filter((u) => u !== e.first).map((u) => ({ label: petLabel(S, u), v: u })), 'None');
		}
		const b = take(e), a = e.first;
		if (b && inPlay(S, a) && inPlay(S, b)) {
			[S.pets[a].slots, S.pets[b].slots] = [S.pets[b].slots, S.pets[a].slots];
			ev(S, { t: 'swap', uid: a, with: b });
			settle(S, a); if (notWiped(S, b)) settle(S, b);
		}
		return null;
	},
	// (Crinkle) "Paint 1 pet, then transform Crinkle into Crokle!" Any Pet in play (rev 7; before, 1 of its painter's own), with a card from their hand.
	painto: (S, e) => {
		if (!e.st) {
			if (!('pick' in e)) { const any = S.rev >= 7, r = ask(any ? 'Painto: paint 1 Pet' : 'Painto: paint 1 of your Pets', paintOpts(S, e.who, any ? allInPlay(S).filter((u) => !guardedFrom(S, e.who, u, false)) : ownInPlay(S, e.who)), 'Skip'); if (r) return r; }
			else paintWith(S, e.who, take(e), 'hand');
			e.st = 1;
		}
		return transformStep(S, e);
	},
	// (Crokle) "Move all pets off the Canvas." Every Pet on it, covered ones too, back to its own painter's Palette.
	blowboom: (S, e) => { const all = WHEEL.flatMap((c) => S.canvas[c].slice().reverse()).filter((u) => !stuck(S, u)); for (const u of all) pushOff(S, e.uid, u); ev(S, { t: 'boom', uid: e.uid, k: all.length }); return null; },
	// (Seven Sisters) "Draw cards until you have 4 in your hand."
	fourSeasons: (S, e) => { const n = 4 - P_(S, e.who).hand.length; if (n > 0) drawN(S, e.who, n); return null; },
	// (Banini) "Draw 1 card and reveal it. Your pets can't be splatted by that color until your next turn." A Newspaper
	// drawn is shown and wards nothing; an empty deck draws nothing.
	flutterBy: (S, e) => {
		const P = P_(S, e.who); if (!P.deck.length) return null;
		const c = S.cards[topOf(P.deck)].c; drawN(S, e.who, 1);
		ev(S, { t: 'show', seat: e.who, c, name: 'Flutter By' });
		if (c !== 'N') (S.pw.ward = S.pw.ward || {})[e.who] = c;
		return null;
	},
	helpingSpores: (S, e) => { healAll(S, e.who); return null; },
	magicForceField: (S, e) => { healAll(S, e.who); if (!S.pw.noWipe) { S.pw.noWipe = true; ev(S, { t: 'nowipe', uid: e.uid }); } return null; },
	normalFire: (S, e) => {
		if ('pick' in e) { const v = take(e); if (v && S.pets[v.uid].slots[v.slot].length) scrapTop(S, v.uid, v.slot); return null; }
		return ask("Normal Fire: scrap 1 color from a Rival's Pet", scrapOpts(S, allInPlay(S).filter((u) => !allies(S, e.who, S.pets[u].owner) && !guardedFrom(S, e.who, u, false))));
	},
	magicFire: (S, e) => { if (!e.st) { const r = healOne(S, e); if (r) return r; e.st = 1; } return transformStep(S, e); },
	teleportation: transformStep, sundown: transformStep, rainySeason: transformStep, peelPress: transformStep, hereComesTheSun: transformStep, thunderClouds: transformStep,
	// (Lightning Ball) "Choose 1 player. Scrap 1 color from 2 of their pets." Any painter (rev 7; before, a Rival); 2 different Pets, while they have colors.
	superLightningStrike: (S, e) => {
		if (!e.rival) {
			const rs = S.rev >= 7 ? S.players.filter((Q) => !Q.out).map((Q) => Q.seat) : rivalsOf(S, e.who);   // (rev 7: any painter, yourself too)
			if ('pick' in e) e.rival = take(e); else if (rs.length === 1) e.rival = rs[0]; else return ask('Super Lightning Strike: whose Pets?', rs.map((r) => ({ label: P_(S, r).name, v: r })));
			if (!e.rival) return null;
			e.hit = [];
		}
		if ('pick' in e) { const v = take(e); if (!v) return null; if (S.pets[v.uid].slots[v.slot].length) scrapTop(S, v.uid, v.slot); e.hit.push(v.uid); }
		if (e.hit.length >= 2) return null;
		const pets = allInPlay(S).filter((u) => S.pets[u].owner === e.rival && !e.hit.includes(u) && !guardedFrom(S, e.who, u, false) && !flowered(S, e.who, u));
		return ask(`Super Lightning Strike: scrap 1 color (${e.hit.length + 1} of 2)`, scrapOpts(S, pets), 'None');
	},
	// (Rainbow Star) "Take 1 color from your scrap pile and paint a pet with it."  (Palee) "... paint Palee with it."
	makeHearts: (S, e) => fromScrap(S, e, allInPlay(S).filter((u) => !guardedFrom(S, e.who, u, false))),
	soakUpTheSun: (S, e) => (inPlay(S, e.uid) && !painted(S, e.uid) ? fromScrap(S, e, [e.uid]) : null),
	lightningStrike: (S, e) => {
		if (!e.st) {
			if (!('pick' in e)) { const r = ask('Lightning Strike: scrap 1 color from a Pet', scrapOpts(S, allInPlay(S).filter((u) => !guardedFrom(S, e.who, u, false) && !flowered(S, e.who, u))), 'None'); if (r) return r; }
			else { const v = take(e); if (v && S.pets[v.uid].slots[v.slot].length) scrapTop(S, v.uid, v.slot); }
			e.st = 1;
		}
		return transformStep(S, e);
	},
	loveBomb: (S, e) => {
		if (!e.list) { e.list = P_(S, e.who).palette.map(topOf).filter(Boolean); drawN(S, e.who, e.list.length); e.i = 0; }
		if ('pick' in e) { paintWith(S, e.who, take(e), 'hand'); e.i++; }
		for (; e.i < e.list.length; e.i++) { const u = e.list[e.i], r = inPlay(S, u) && ask(`Love Bomb: paint ${petLabel(S, u)} with`, paintOpts(S, e.who, [u]), 'Leave it'); if (r) return r; }
		return null;
	},
	sushiBomb: (S, e) => {
		const P = P_(S, e.who); e.kept = e.kept || [];
		for (let n = 0; n < 60; n++) {
			if (!inPlay(S, e.uid) || S.over) return null;
			if ('pick' in e) {
				const v = take(e);
				if (e.card == null) { if (!v) return null; e.card = v; continue; }
				const cid = e.card; e.card = null;
				if (!v) { e.kept.push(S.cards[cid].c); continue; }
				if (P.hand.includes(cid)) { P.hand.splice(P.hand.indexOf(cid), 1); powerThrow(S, e.who, e.uid, cid, v.uid, v.slot); if (S.pending) return null; }
				continue;
			}
			if (e.card == null) {
				const seen = new Set(), o = [];
				for (const cid of P.hand) { const c = S.cards[cid].c; if (seen.has(c) || e.kept.includes(c) || !throwable(S, c)) continue; seen.add(c); o.push({ label: COLOR_NAME[c], v: cid }); }
				return ask('Sushi Bomb: throw which color from your hand?', o, 'Stop throwing');
			}
			const r = ask(`Sushi Bomb: throw ${COLOR_NAME[S.cards[e.card].c]}`, throwOpts(S, e.who, e.uid, S.cards[e.card].c), 'Keep it');
			if (r) return r;
			return null;
		}
		return null;
	},
	bambooSword: (S, e) => {
		if (!e.st) { e.st = 1; S.pw.guard[e.uid] = e.who; }
		if ('pick' in e) { const u = take(e); if (u && inPlay(S, u)) { if (shielded(S, u)) ev(S, { t: 'saved', uid: u }); else wipe(S, u, 'power'); } return null; }
		return ask('Bamboo Sword: wipe out which Pet?', allInPlay(S).filter((u) => u !== e.uid && !guardedFrom(S, e.who, u, false)).map((u) => ({ label: petLabel(S, u), v: u })), 'None');
	},
	cloudWalk: (S, e) => {
		if ('pick' in e) { paintWith(S, e.who, take(e), 'deck'); shuffleDeck(S, e.who); return null; }
		const r = ask('Cloud Walk: paint 1 of your Pets with a cool color from your deck', paintOpts(S, e.who, ownInPlay(S, e.who), 'deck', ['G', 'B', 'P']), 'None');
		if (!r) shuffleDeck(S, e.who);
		return r;
	},
	icePower: (S, e) => pickRival(S, e, 'Ice Power: whose Pets lose their powers until your next turn?', (r) => { S.pw.muted[r] = e.who; ev(S, { t: 'freeze', seat: r, by: e.who }); }),
	dinoMight: (S, e) => pickRival(S, e, 'Dino Might: scrap all the colors from whose Pets?', (r) => {
		const hit = Object.keys(S.pets).filter((u) => S.pets[u].owner === r && (S.pets[u].slots[0].length || S.pets[u].slots[1].length));
		for (const u of hit) for (const st of S.pets[u].slots) { for (const cid of st) P_(S, S.cards[cid].owner).scrap.push(cid); st.length = 0; }
		ev(S, { t: 'dino', seat: r, k: hit.length });
		for (const u of hit) if (notWiped(S, u)) settle(S, u);
	}),
	trainingFoodWizards: (S, e) => {
		if (!e.st) { e.st = 1; e.done = []; drawN(S, e.who, 2); }
		if ('pick' in e) {
			const v = take(e);
			if (e.st <= 2) { if (v) { paintWith(S, e.who, v, 'hand'); e.done.push(v.uid); } e.st++; }
			else { if (v != null && inPlay(S, e.uid) && S.pets[e.uid].slots[v].length) scrapTop(S, e.uid, v); return null; }
		}
		for (; e.st <= 2; e.st++) { const r = ask(`Training Food Wizards: paint 1 of your Pets (${e.st} of 2)`, paintOpts(S, e.who, ownInPlay(S, e.who).filter((u) => !e.done.includes(u))), 'Skip'); if (r) return r; }
		if (!inPlay(S, e.uid)) return null;
		const ks = [0, 1].filter((k) => S.pets[e.uid].slots[k].length);
		if (ks.length < 2) { if (ks.length) scrapTop(S, e.uid, ks[0]); return null; }
		return ask(`Training Food Wizards: scrap which color from ${nameOf(S, e.uid)}?`, ks.map((k) => ({ label: `${topC(S, e.uid, k)} (${SYM[k]})`, v: k })));
	},
	ultimatePotion: (S, e) => {
		if (!e.st) { e.st = 1; e.done = []; }
		if ('pick' in e) { const v = take(e); if (v) { paintWith(S, e.who, v, 'deck'); e.done.push(v.uid); } e.st++; }
		for (; e.st <= 3; e.st++) { const r = ask(`Ultimate Potion: paint 1 of your Pets with a color from your deck (${e.st} of 3)`, paintOpts(S, e.who, ownInPlay(S, e.who).filter((u) => !e.done.includes(u)), 'deck'), 'Skip'); if (r) return r; }
		shuffleDeck(S, e.who);
		return null;
	},
	hide: (S, e) => {
		if ('pick' in e) {
			const u = take(e);
			if (u && inPlay(S, u) && inPlay(S, e.uid)) { takeOut(S, e.uid); const st = stackOf(S, u); st.splice(st.length - 1, 0, e.uid); S.pw.hidden[e.uid] = 1; ev(S, { t: 'hide', uid: e.uid, under: u }); }
			return null;
		}
		if (!inPlay(S, e.uid)) return null;
		const covers = [...P_(S, e.who).palette.map(topOf), ...WHEEL.map((c) => topOf(S.canvas[c]))].filter((u) => u && u !== e.uid);
		return ask(`${e.name}: hide ${nameOf(S, e.uid)} under which Pet?`, covers.map((u) => ({ label: `under ${petLabel(S, u)}`, v: u })), "Don't hide");
	},
	secretDance: (S, e) => {
		if (!e.st) { e.st = 1; drawN(S, e.who, 5); }
		if ('pick' in e) { paintWith(S, e.who, take(e), 'hand'); e.st++; }
		for (; e.st <= 2; e.st++) { const r = inPlay(S, e.uid) && ask(`Secret Dance: paint ${nameOf(S, e.uid)} (${e.st} of 2)`, paintOpts(S, e.who, [e.uid]), 'Skip'); if (r) return r; }
		return null;
	},
	colorfulLight: (S, e) => {
		const P = P_(S, e.who);
		if (noHeal(S)) { ev(S, { t: 'noheal', uid: e.uid }); return null; }   // (rev 10, Bad Vibes: bringing a wiped-out Pet back is a heal)
		if (!e.st) {
			if (!('pick' in e)) return ask('Colorful Light: which wiped-out Pet comes back onto your Palette?', P.wiped.map((u) => ({ label: nameOf(S, u), v: u })), 'None');
			const u = take(e); e.st = 1;
			if (!u || !P.wiped.includes(u)) return null;
			P.wiped.splice(P.wiped.indexOf(u), 1); toPalette(S, u); e.u = u;
			return ask(`Colorful Light: paint ${nameOf(S, u)} with`, paintOpts(S, e.who, [u]), 'Leave it');
		}
		if ('pick' in e) paintWith(S, e.who, take(e), 'hand');
		return null;
	},
	floatingCarrot: (S, e) => {
		if (!e.src) {
			if (!('pick' in e)) return ask(`${e.name}: move a color from which Pet?`, scrapOpts(S, allInPlay(S).filter((u) => !guardedFrom(S, e.who, u, false))), 'None');
			const v = take(e); if (!v) return null; e.src = v;
			return ask(`${e.name}: put the ${topC(S, v.uid, v.slot)} on which Pet?`, allInPlay(S).filter((u) => u !== v.uid && !guardedFrom(S, e.who, u, false)).flatMap((u) => [0, 1].map((k) => ({ label: `${petLabel(S, u)}, ${SYM[k]}`, v: { uid: u, slot: k } }))), 'None');
		}
		const v = take(e), s = e.src;
		if (v && S.pets[s.uid].slots[s.slot].length && inPlay(S, v.uid)) {
			const cid = S.pets[s.uid].slots[s.slot].pop(); S.pets[v.uid].slots[v.slot].push(cid);
			ev(S, { t: 'float', from: s.uid, uid: v.uid, c: S.cards[cid].c });
			if (notWiped(S, s.uid)) settle(S, s.uid);
			settle(S, v.uid);
		}
		return null;
	},
	bubbleCharge: (S, e) => {
		const cards = [];
		for (const Q of S.players) if (!allies(S, e.who, Q.seat)) { const keep = []; for (const cid of Q.scrap) (S.cards[cid].c === 'N' ? keep : cards).push(cid); Q.scrap = keep; }
		ev(S, { t: 'charge', uid: e.uid, k: cards.length });
		for (const cid of cards) {
			if (!inPlay(S, e.uid)) { P_(S, S.cards[cid].owner).scrap.push(cid); continue; }
			S.pets[e.uid].slots[bestSlot(S, e.uid, S.cards[cid].c)].push(cid);
			settle(S, e.uid);
		}
		return null;
	},
	lightningShield: (S, e) => {
		for (let n = 0; n < 60 && e.cards.length; n++) {
			if (S.over) return null;
			const cid = e.cards[0];
			if ('pick' in e) { const v = take(e); e.cards.shift(); if (v) { powerThrow(S, e.who, e.uid, cid, v.uid, v.slot); if (S.pending) return null; } else P_(S, S.cards[cid].owner).scrap.push(cid); continue; }
			const r = throwable(S, S.cards[cid].c) && ask(`Lightning Shield: throw ${COLOR_NAME[S.cards[cid].c]}`, throwOpts(S, e.who, e.uid, S.cards[cid].c), 'Let it drop');
			if (r) return r;
			e.cards.shift(); P_(S, S.cards[cid].owner).scrap.push(cid);
		}
		return null;
	},
	// ---- rules rev 10: the second printing, first batch (the maker's cards, uploaded 2026-12-18)
	// (White Out) "Choose 1 Rival. Their pets have no powers until your next turn." (Ice Power's own words, near enough.)
	frostBreath: (S, e) => pickRival(S, e, 'Frost Breath: whose Pets lose their powers until your next turn?', (r) => { S.pw.muted[r] = e.who; ev(S, { t: 'freeze', seat: r, by: e.who }); }),
	// (White Out) "Rival pets can't move to the Canvas until your next turn." (why: move)
	maxBlizzard: (S, e) => { (S.pw.bliz = S.pw.bliz || {})[e.who] = 1; ev(S, { t: 'blizzard', seat: e.who }); return null; },
	itsGettingDark: transformStep, heatUp: transformStep,
	// (Umber) "Draw 1 card, then transform Umber into Omni!"
	fullPotential: (S, e) => { if (!e.st) { e.st = 1; drawN(S, e.who, 1); } return transformStep(S, e); },
	// (Umber) "Until your next turn, the next power a Rival's pet tries to use does not work." (resolve)
	soundBeam: (S, e) => { (S.pw.beam = S.pw.beam || {})[e.who] = 1; ev(S, { t: 'beam', seat: e.who }); return null; },
	// (Mushy) "Mushy can't be wiped out until your next turn. Put Mushy's colors back in your hand." The colors become this
	// painter's cards, whoever's they were.
	shrinkAndHide: (S, e) => {
		if (!inPlay(S, e.uid)) return null;
		S.pw.guard[e.uid] = e.who;
		const P = P_(S, e.who); let k = 0;
		for (const st of S.pets[e.uid].slots) { for (const cid of st) { S.cards[cid].owner = e.who; P.hand.push(cid); k++; } st.length = 0; }
		ev(S, { t: 'shrink', uid: e.uid, k });
		settle(S, e.uid);
		return null;
	},
	// (Fireball Mushy) "Take 2 colors from your scrap pile and throw them at other pets." Each: a color, then a Pet and a
	// swatch; a Newspaper can stop either.
	fireballs: (S, e) => {
		const P = P_(S, e.who); e.k = e.k || 0;
		for (let n = 0; n < 12; n++) {
			if (S.over || e.k >= 2 || !inPlay(S, e.uid)) return null;
			if ('pick' in e) {
				const v = take(e);
				if (e.card == null) { if (!v) return null; e.card = v; continue; }
				const cid = e.card; e.card = null;
				if (!v || !P.scrap.includes(cid)) return null;
				P.scrap.splice(P.scrap.indexOf(cid), 1); e.k++;
				powerThrow(S, e.who, e.uid, cid, v.uid, v.slot);
				if (S.pending) return null;
				continue;
			}
			if (e.card == null) {
				const seen = new Set(), o = [];
				for (const cid of P.scrap) { const c = S.cards[cid].c; if (seen.has(c) || !throwable(S, c)) continue; seen.add(c); o.push({ label: COLOR_NAME[c], v: cid }); }
				return ask(`Fireballs: throw which color from your scrap pile? (${e.k + 1} of 2)`, o, 'Stop');
			}
			return ask(`Fireballs: throw the ${COLOR_NAME[S.cards[e.card].c]} at`, throwOpts(S, e.who, e.uid, S.cards[e.card].c), 'Keep it');
		}
		return null;
	},
	// (Screblbebl) "Scrap 2 cards from each player's deck." Its own painter's too; a Rival with Flower Shield keeps theirs.
	superBlast: (S, e) => {
		for (const Q of S.players) {
			if (Q.out) continue;
			if (flowerSeat(S, e.who, Q.seat)) { ev(S, { t: 'flowered', seat: Q.seat }); continue; }
			let k = 0; for (; k < 2 && Q.deck.length; k++) Q.scrap.push(Q.deck.pop());
			ev(S, { t: 'blast', seat: Q.seat, k });
		}
		return null;
	},
	// (Screblbebl) "Take all the colors from your scrap pile and paint Screblbebl with them." As Bubble Charge: each where it
	// does least harm; Newspapers stay.
	mindBlown: (S, e) => {
		const P = P_(S, e.who), cards = [], keep = [];
		for (const cid of P.scrap) (S.cards[cid].c === 'N' ? keep : cards).push(cid);
		P.scrap = keep;
		ev(S, { t: 'mindblown', uid: e.uid, k: cards.length });
		for (const cid of cards) {
			if (!inPlay(S, e.uid)) { P_(S, S.cards[cid].owner).scrap.push(cid); continue; }
			S.pets[e.uid].slots[bestSlot(S, e.uid, S.cards[cid].c)].push(cid);
			settle(S, e.uid);
		}
		return null;
	},
	// (Omni) "Wipe out every pet on the Canvas." Covered ones too. (Its banner, black + white, is a wipe-out: a last act.)
	destruction: (S, e) => {
		const all = WHEEL.flatMap((c) => S.canvas[c].slice());
		ev(S, { t: 'destruction', uid: e.uid, k: all.length });
		for (const u of all) { if (shielded(S, u)) ev(S, { t: 'saved', uid: u }); else wipe(S, u, 'power'); }
		return null;
	},
	// ---- rules rev 11: the second printing, batch 2
	// (Mush-Kit) "Take 1 color from a painted pet." Into the taker's hand (the owner, 2026-12-19).
	poisonBite: (S, e) => {
		if ('pick' in e) { const v = take(e); if (v && S.pets[v.uid].slots[v.slot].length) takeCard(S, e.who, v.uid, v.slot, e.name); return null; }
		return ask('Poison Bite: take 1 color from which Pet?', scrapOpts(S, allInPlay(S).filter((u) => !guardedFrom(S, e.who, u, false))), 'None');
	},
	// (Mush-Kit) "Look at each Rival's hand, then transform Mush-Kit!" Its painter sees them for the rest of this turn (view).
	glow: (S, e) => { (S.pw.peek = S.pw.peek || {})[e.who] = S.turn; ev(S, { t: 'peek', seat: e.who }); return transformStep(S, e); },
	// (Mush-Cat) "Take 1 color from 3 painted pets, then wipe out those pets." 3 different Pets, while there are any.
	poisonClaw: (S, e) => {
		e.hit = e.hit || [];
		if ('pick' in e) { const v = take(e); if (v && S.pets[v.uid].slots[v.slot].length) { takeCard(S, e.who, v.uid, v.slot, e.name); e.hit.push(v.uid); } else e.hit.push(null); }
		const left = e.hit.length < 3 && e.hit[e.hit.length - 1] !== null ? scrapOpts(S, allInPlay(S).filter((u) => !e.hit.includes(u) && !guardedFrom(S, e.who, u, false))) : [];
		if (left.length) return ask(`Poison Claw: take 1 color (${e.hit.length + 1} of 3)`, left, e.hit.length ? 'No more' : 'None');
		for (const u of e.hit) if (u && notWiped(S, u)) { if (shielded(S, u)) ev(S, { t: 'saved', uid: u }); else wipe(S, u, 'power'); }
		return null;
	},
	// (Mush-Cat) "Heal all of your wiped-out pets."
	healing: (S, e) => { healAll(S, e.who); return null; },
	// (Snaboom) "Take 1 warm color from each painted pet." Every painted Pet in play but Snaboom: its first warm swatch.
	steal: (S, e) => {
		for (const u of allInPlay(S)) {
			if (u === e.uid || guardedFrom(S, e.who, u, false)) continue;
			const k = [0, 1].find((j) => S.pets[u].slots[j].length && WARM.includes(S.cards[topOf(S.pets[u].slots[j])].c));
			if (k !== undefined && notWiped(S, u)) takeCard(S, e.who, u, k, e.name);
		}
		return null;
	},
	// (Snaboom) "Wipe out all the pets on 1 Rival's palette." Covered ones too. (Its banner, 2 blacks, is a wipe-out: a last act.)
	kaboom: (S, e) => pickRival(S, e, "Kaboom!: wipe out the Pets on which Rival's Palette?", (r) => {
		const all = P_(S, r).palette.flatMap((st) => st.slice());
		ev(S, { t: 'kaboom', uid: e.uid, seat: r, k: all.length });
		for (const u of all) { if (shielded(S, u)) ev(S, { t: 'saved', uid: u }); else wipe(S, u, 'power'); }
	}),
	// (Sword of Ragnorok) "Scrap 1 color from up to 3 different pets."
	spikeWave: (S, e) => {
		e.hit = e.hit || [];
		if ('pick' in e) { const v = take(e); if (!v) return null; if (S.pets[v.uid].slots[v.slot].length) scrapTop(S, v.uid, v.slot); e.hit.push(v.uid); }
		if (e.hit.length >= 3) return null;
		return ask(`Spike Wave: scrap 1 color (${e.hit.length + 1} of up to 3)`, scrapOpts(S, allInPlay(S).filter((u) => !e.hit.includes(u) && !guardedFrom(S, e.who, u, false) && !flowered(S, e.who, u))), e.hit.length ? 'No more' : 'None');
	},
	// (Sword of Ragnorok) "Take 1 card from each player's scrap pile and throw them." Each painter's pile in turn: a color,
	// then a Pet; a Newspaper can stop any. A pile with no color to throw is passed over.
	lavaExplosion: (S, e) => {
		if (!e.seats) { e.seats = S.players.filter((Q) => !Q.out).map((Q) => Q.seat); e.i = 0; }
		for (let n = 0; n < 40 && e.i < e.seats.length; n++) {
			if (S.over || !inPlay(S, e.uid)) return null;
			const Q = P_(S, e.seats[e.i]);
			if ('pick' in e) {
				const v = take(e);
				if (e.card == null) { if (!v) { e.i++; continue; } e.card = v; continue; }
				const cid = e.card; e.card = null; e.i++;
				if (v && Q.scrap.includes(cid)) { Q.scrap.splice(Q.scrap.indexOf(cid), 1); powerThrow(S, e.who, e.uid, cid, v.uid, v.slot); if (S.pending) return null; }
				continue;
			}
			if (e.card == null) {
				const seen = new Set(), o = [];
				for (const cid of Q.scrap) { const c = S.cards[cid].c; if (seen.has(c) || !throwable(S, c)) continue; seen.add(c); o.push({ label: COLOR_NAME[c], v: cid }); }
				if (!o.length) { e.i++; continue; }
				return ask(`Lava Explosion: take which color from ${Q.name}'s scrap pile?`, o, 'None');
			}
			const r = ask(`Lava Explosion: throw the ${COLOR_NAME[S.cards[e.card].c]} at`, throwOpts(S, e.who, e.uid, S.cards[e.card].c), 'Leave it');
			if (r) return r;
			e.card = null; e.i++;
		}
		return null;
	},
	// (Raiyofo) "Move Raiyofo to the Canvas, then scrap 1 color from your hand." To its blend's spot, without the turn's Move.
	fireHop: (S, e) => {
		if (!e.st) {
			e.st = 1;
			const w = whereIs(S, e.uid), m = trueColor(S, e.uid), to = m.cs.find((c) => !blockedFor(S, c, e.uid));
			const frozen = S.pw.bliz && Object.keys(S.pw.bliz).some((k) => !allies(S, k, e.who));
			if (w.zone === 'palette' && w.top && to && !frozen) { takeOut(S, e.uid); putOn(S, S.canvas[to], e.uid); ev(S, { t: 'hop', uid: e.uid, to }); watched(S); checkWin(S); }
		}
		if ('pick' in e) { const cid = take(e); const P = P_(S, e.who); if (cid && P.hand.includes(cid)) { P.hand.splice(P.hand.indexOf(cid), 1); P.scrap.push(cid); ev(S, { t: 'handscrap', seat: e.who, c: S.cards[cid].c }); } return null; }
		const P = P_(S, e.who), seen = new Set(), o = [];
		for (const cid of P.hand) { const c = S.cards[cid].c; if (c === 'N' || seen.has(c)) continue; seen.add(c); o.push({ label: COLOR_NAME[c], v: cid }); }
		return ask('Fire Hop: scrap which color from your hand?', o);
	},
	// (Firebright) "Draw 1 card. If it's a warm color, you can throw it, then draw 1 card." The second draw follows a throw.
	lightningBlast: (S, e) => {
		const P = P_(S, e.who);
		if (!e.st) {
			e.st = 1; if (!P.deck.length) return null;
			e.card = topOf(P.deck); drawN(S, e.who, 1);
			ev(S, { t: 'show', seat: e.who, c: S.cards[e.card].c, name: e.name });
			if (!WARM.includes(S.cards[e.card].c) || !inPlay(S, e.uid)) return null;
			return ask(`Lightning Blast: throw the ${COLOR_NAME[S.cards[e.card].c]}?`, throwOpts(S, e.who, e.uid, S.cards[e.card].c), 'Keep it');
		}
		if (e.st === 1) {
			e.st = 2;
			const v = 'pick' in e ? take(e) : null;
			if (!v || !P.hand.includes(e.card)) return null;
			P.hand.splice(P.hand.indexOf(e.card), 1);
			powerThrow(S, e.who, e.uid, e.card, v.uid, v.slot);
			if (S.pending) return null;
		}
		if (e.st === 2) { e.st = 3; drawN(S, e.who, 1); }
		return null;
	},
	// (Firebright) "Each Rival reveals their hand. Scrap all their cool colors." (A Rival with Flower Shield shows, and keeps.)
	fireLight: (S, e) => {
		for (const r of rivalsOf(S, e.who)) {
			const Q = P_(S, r);
			ev(S, { t: 'handshow', seat: r, cs: Q.hand.map((c) => S.cards[c].c), name: e.name });
			if (flowerSeat(S, e.who, r)) { ev(S, { t: 'flowered', seat: r }); continue; }
			const cool = Q.hand.filter((c) => COOL.includes(S.cards[c].c));
			for (const c of cool) { Q.hand.splice(Q.hand.indexOf(c), 1); Q.scrap.push(c); }
			ev(S, { t: 'coolscrap', seat: r, k: cool.length });
		}
		return null;
	},
	// ---- rules rev 12: the second printing, batch 3
	// (Fuzzybear) "Other pets have no powers until your next turn." (chilled)
	chill: (S, e) => { S.pw.chill = { by: e.who, uid: e.uid }; ev(S, { t: 'chill', uid: e.uid, seat: e.who }); return null; },
	darkFlash: transformStep, erase: (S, e) => { shuffleIn(S, e.who); return transformStep(S, e); },
	// (Dark Fuzzybear) "At the end of your turn, if Dark Fuzzybear didn't move this turn: wipe out 1 pet." (closeTurn queues it)
	deathStare: (S, e) => {
		if ('pick' in e) { const u = take(e); if (u && inPlay(S, u)) { if (shielded(S, u)) ev(S, { t: 'saved', uid: u }); else wipe(S, u, 'power'); } return null; }
		return ask('Death Stare: wipe out which Pet?', allInPlay(S).filter((u) => u !== e.uid && !guardedFrom(S, e.who, u, false)).map((u) => ({ label: petLabel(S, u), v: u })));
	},
	// (Dark Fuzzybear) "Each Rival draws 1 card and reveals it. They can't paint with that color for the rest of the game."
	creepyTeaFireworks: (S, e) => {
		for (const r of rivalsOf(S, e.who)) {
			const Q = P_(S, r); if (!Q.deck.length) continue;
			const c = S.cards[topOf(Q.deck)].c; drawN(S, r, 1);
			ev(S, { t: 'show', seat: r, c, name: e.name });
			if (c !== 'N') { S.pw.curse = S.pw.curse || {}; (S.pw.curse[r] = S.pw.curse[r] || []).includes(c) || S.pw.curse[r].push(c); ev(S, { t: 'curse', seat: r, c }); }
		}
		return null;
	},
	// (Macey) "Wipe out 1 pet, then scrap all the colors from pets next to it. Scrap all the colors from Macey."
	lightning: (S, e) => {
		if ('pick' in e) {
			const u = take(e);
			if (u && inPlay(S, u)) {
				const near = neighbours(S, u);
				if (shielded(S, u)) ev(S, { t: 'saved', uid: u }); else wipe(S, u, 'power');
				for (const n of near) if (notWiped(S, n) && !flowered(S, e.who, n) && painted(S, n)) { for (const st of S.pets[n].slots) { for (const cid of st) P_(S, S.cards[cid].owner).scrap.push(cid); st.length = 0; } ev(S, { t: 'scorch', uid: n }); settle(S, n); }
			}
			if (notWiped(S, e.uid) && painted(S, e.uid)) { for (const st of S.pets[e.uid].slots) { for (const cid of st) P_(S, S.cards[cid].owner).scrap.push(cid); st.length = 0; } ev(S, { t: 'scorch', uid: e.uid }); settle(S, e.uid); }
			return null;
		}
		return ask('Lightning: wipe out which Pet?', allInPlay(S).filter((u) => u !== e.uid && !guardedFrom(S, e.who, u, false)).map((u) => ({ label: petLabel(S, u), v: u })), 'None');
	},
	// (Mimifly) "Choose 1 pet on the Canvas. Search your deck for 2 colors that match that pet and paint Mimifly with them."
	camouflage: (S, e) => {
		if ('pick' in e) {
			const u = take(e);
			if (u && inPlay(S, u) && inPlay(S, e.uid)) {
				const D = P_(S, e.who).deck, want = colorsOf(S, u);
				for (const k of [0, 1]) { const i = D.findIndex((cid) => S.cards[cid].c === want[k]); if (i < 0) continue; const cid = D.splice(i, 1)[0]; S.pets[e.uid].slots[k].push(cid); ev(S, { t: 'paint', seat: e.who, uid: e.uid, slot: k, c: want[k], power: true }); }
				settle(S, e.uid);
				for (const c of new Set(want)) lavaPaint(S, e.uid, c);
				shuffleDeck(S, e.who);
			}
			return null;
		}
		return ask('Camouflage: match which Pet on the Canvas?', canvasTops(S).filter((u) => u !== e.uid).map((u) => ({ label: `${petLabel(S, u)} (${colorsOf(S, u).map((c) => COLOR_NAME[c]).join(' + ')})`, v: u })), 'None');
	},
	// (Otis) "Heal 1 wiped-out Pet. If you do, wipe out 1 Pet. Then, scrap 1 color from Otis."
	crystalChaos: (S, e) => {
		if (!e.st) {
			const all = S.players.filter((Q) => !Q.out).flatMap((Q) => Q.wiped);
			if (!('pick' in e)) { const r = !noHeal(S) && ask('Crystal Chaos: heal which wiped-out Pet?', all.map((u) => ({ label: petLabel(S, u), v: u })), 'None'); if (r) return r; return null; }
			const u = take(e); e.st = 1;
			if (!u || !all.includes(u)) return null;
			const n0 = P_(S, S.pets[u].owner).wiped.length; healPet(S, u);
			if (P_(S, S.pets[u].owner).wiped.length === n0) return null;   // (not healed: nothing more)
			const r = ask('Crystal Chaos: wipe out which Pet?', allInPlay(S).filter((x) => !guardedFrom(S, e.who, x, false)).map((x) => ({ label: petLabel(S, x), v: x })));
			if (r) return r;
			e.st = 2;
		}
		if (e.st === 1) { const u = 'pick' in e ? take(e) : null; if (u && inPlay(S, u)) { if (shielded(S, u)) ev(S, { t: 'saved', uid: u }); else wipe(S, u, 'power'); } e.st = 2; }
		if (e.st === 2) {
			e.st = 3;
			if (!notWiped(S, e.uid)) return null;
			const ks = [0, 1].filter((k) => S.pets[e.uid].slots[k].length);
			if (ks.length === 1) { scrapTop(S, e.uid, ks[0]); return null; }
			if (ks.length === 2) return ask(`Crystal Chaos: scrap which color from ${nameOf(S, e.uid)}?`, ks.map((k) => ({ label: `${topC(S, e.uid, k)} (${SYM[k]})`, v: k })));
			return null;
		}
		const k = 'pick' in e ? take(e) : null;
		if (k != null && notWiped(S, e.uid) && S.pets[e.uid].slots[k].length) scrapTop(S, e.uid, k);
		return null;
	},
	// ---- rules rev 13: the second printing, batch 4
	// (Pom-Pow) "Shuffle your scrap pile into your deck, then transform Pom-Pow into Lighter!"
	stellarCaster: (S, e) => { shuffleIn(S, e.who); return transformStep(S, e); },
	splashEye: transformStep,
	// (Lighter) "Move all pets off of the Canvas." (Crokle's Blowboom, in Lighter's words)
	lightningStrikeLighter: (S, e) => { const all = WHEEL.flatMap((c) => S.canvas[c].slice().reverse()).filter((u) => !stuck(S, u)); for (const u of all) pushOff(S, e.uid, u); ev(S, { t: 'boom', uid: e.uid, k: all.length }); return null; },
	// (Lighter) "Search your deck for a red, yellow, and blue card. Reveal them, then put them in your hand."
	cosmicSpell: (S, e) => {
		const P = P_(S, e.who), got = [];
		for (const c of ['R', 'Y', 'B']) { const i = P.deck.findIndex((cid) => S.cards[cid].c === c); if (i >= 0) { P.hand.push(P.deck.splice(i, 1)[0]); got.push(c); } }
		ev(S, { t: 'handshow', seat: e.who, cs: got, name: e.name });
		shuffleDeck(S, e.who);
		return null;
	},
	// (Roller) "Paint 1 pet. If you painted a Rival's pet, draw 1 card." Any Pet in play, from the hand.
	paintSplash: (S, e) => {
		if ('pick' in e) {
			const v = take(e);
			if (v && inPlay(S, v.uid)) {
				const rival = !allies(S, e.who, S.pets[v.uid].owner), P = P_(S, e.who);
				paintWith(S, e.who, v, 'hand');
				if (rival && !P.hand.includes(v.card)) drawN(S, e.who, 1);   // (it was painted: the card left the hand)
			}
			return null;
		}
		return ask('Paint Splash: paint 1 Pet', paintOpts(S, e.who, allInPlay(S).filter((u) => !guardedFrom(S, e.who, u, false))), 'Skip');
	},
	// (Roller VStar) "Scrap 1 Rival's whole hand." (A Rival with Flower Shield keeps it.)
	fireBreath: (S, e) => pickRival(S, e, "Fire Breath: scrap which Rival's whole hand?", (r) => {
		if (flowerSeat(S, e.who, r)) { ev(S, { t: 'flowered', seat: r }); return; }
		const Q = P_(S, r), k = Q.hand.length; Q.scrap.push(...Q.hand); Q.hand = [];
		ev(S, { t: 'handgone', seat: r, k });
	}),
	// (The Scammer) the swap: which Rival's Extra Pet (his painter's choice; one, at once). (scam() queued it)
	bloxFruitsRolex: (S, e) => {
		const owner = S.pets[e.uid].owner;
		const opts = rivalsOf(S, owner).flatMap((r) => P_(S, r).extra.map((u) => ({ label: petLabel(S, u), v: u })));
		let u = null;
		if ('pick' in e) u = take(e);
		else if (opts.length === 1) u = opts[0].v;
		else if (opts.length > 1) return ask('Blox Fruits Rolex: swap The Scammer with which Extra Pet?', opts);
		if (!u || !opts.some((o) => o.v === u)) { limboOut(S, e.uid); return null; }   // (no Extra Pet left by now: he is wiped out after all)
		const at = S.pw.limbo[e.uid];
		delete S.pw.limbo[e.uid];
		const r = S.pets[u].owner, Rp = P_(S, r), Op = P_(S, owner);
		Rp.extra.splice(Rp.extra.indexOf(u), 1);
		S.pets[u].owner = owner;
		S.pets[e.uid].owner = r; Rp.extra.push(e.uid);
		// rev 14 (the maker): the traded Pet takes his place in play; rev 13 put it among his painter's Extra Pets
		const st = S.rev >= 14 && at && at.zone ? (at.zone === 'palette' ? Op.palette[at.spot] : S.canvas[at.spot]) : null;
		if (st) st.splice(Math.min(at.k, st.length), 0, u); else Op.extra.push(u);
		ev(S, { t: 'scammed', uid: e.uid, with: u, from: owner, to: r, ...(st ? { into: at.zone, spot: at.spot } : {}) });
		if (st) settle(S, u);   // (its colors may not be that spot's: it moves as any Pet would)
		return null;
	},
};
/** The Scammer's swap did not happen (cancelled, or nothing left to swap with): he is wiped out after all. */
function limboOut(S, uid) {
	if (!S.pw || !S.pw.limbo || !S.pw.limbo[uid]) return;
	delete S.pw.limbo[uid];
	P_(S, S.pets[uid].owner).wiped.push(uid);
	ev(S, { t: 'wipe', uid, why: 'power' });
}
/** The Pets showing on the spots beside this one's (Macey's Lightning): on a Palette, left and right; on the Canvas, round the wheel. */
function neighbours(S, uid) {
	const w = whereIs(S, uid), out = [];
	if (w.zone === 'palette') { const P = P_(S, S.pets[uid].owner); for (const i of [w.spot - 1, w.spot + 1]) if (i >= 0 && i < PALETTE && P.palette[i].length) out.push(topOf(P.palette[i])); }
	else if (w.zone === 'canvas') { const i = WHEEL.indexOf(w.spot); for (const d of [5, 1]) { const st = S.canvas[WHEEL[(i + d) % 6]]; if (st.length) out.push(topOf(st)); } }
	return out.filter((u) => u !== uid);
}
/** A painter's whole scrap pile shuffled back into their deck (Erase, Stellar Caster). */
function shuffleIn(S, seat) { const P = P_(S, seat); const k = P.scrap.length; P.deck.push(...P.scrap); P.scrap = []; shuffleDeck(S, seat); ev(S, { t: 'reshuffle', seat, k }); }
const COOL = ['G', 'B', 'P'];
/** A color taken off a Pet (Poison Bite, Steal): into the taker's hand, theirs from now on (the owner, 2026-12-19). */
function takeCard(S, who, uid, slot, name) {
	const cid = S.pets[uid].slots[slot].pop(); if (!cid) return;
	S.cards[cid].owner = who; P_(S, who).hand.push(cid);
	ev(S, { t: 'take', seat: who, uid, c: S.cards[cid].c, name });
	settle(S, uid);
}
EFFECT.playtime = EFFECT.floatingCarrot;   // (Poppy: "Move a color from 1 pet to another pet", the same words as Floating Carrot)
// ---- the third printing, batch 3 (rules 17)
// (Frogonot) "Move 1 of your pets to the Canvas, if possible." Not the turn's Move; where a Move could go.
EFFECT.superBoosters = (S, e) => {
	const by = S.pw.bliz && Object.keys(S.pw.bliz).find((k) => !allies(S, k, e.who));
	const spots = (u) => trueColor(S, u).cs.filter((c) => !blockedFor(S, c, u));
	const can = by ? [] : P_(S, e.who).palette.map(topOf).filter((u) => u && inPlay(S, u) && !withdrawn(S, u) && !powerOn(S, u, 'hideAway') && spots(u).length);
	if ('pick' in e) { const v = take(e); if (v && can.includes(v.uid) && spots(v.uid).includes(v.to)) goCanvas(S, e.who, v.uid, v.to, { power: true }); return null; }
	return ask('Super Boosters: move which of your Pets to the Canvas?', can.flatMap((u) => spots(u).map((c) => ({ label: `${petLabel(S, u)} to ${COLOR_NAME[c]}`, v: { uid: u, to: c } }))), 'None');
};
// (Frogonot) "If Frogonot moves: search your deck for 1 card and put it in your hand. Then, shuffle your deck."
EFFECT.explore = (S, e) => {
	const P = P_(S, e.who);
	if ('pick' in e) { const cid = take(e); if (cid && P.deck.includes(cid)) { P.deck.splice(P.deck.indexOf(cid), 1); P.hand.push(cid); ev(S, { t: 'explore', uid: e.uid, seat: e.who }); } shuffleDeck(S, e.who); return null; }
	const seen = new Set(), o = [];
	for (const cid of P.deck) { const c = S.cards[cid].c; if (seen.has(c)) continue; seen.add(c); o.push({ label: c === 'N' ? 'a Newspaper' : COLOR_NAME[c], v: cid }); }
	if (!o.length) { shuffleDeck(S, e.who); return null; }
	return ask('Explore: put which card from your deck into your hand?', o, 'None');
};
// (Bananacat) "Move 1 card from your hand to the bottom of your deck."
EFFECT.secretHatch = (S, e) => {
	const P = P_(S, e.who);
	if ('pick' in e) { const cid = take(e); if (cid && P.hand.includes(cid)) { P.hand.splice(P.hand.indexOf(cid), 1); P.deck.unshift(cid); ev(S, { t: 'hatch', uid: e.uid, seat: e.who }); } return null; }
	const seen = new Set(), o = [];
	for (const cid of P.hand) { const c = S.cards[cid].c; if (seen.has(c)) continue; seen.add(c); o.push({ label: c === 'N' ? 'a Newspaper' : COLOR_NAME[c], v: cid }); }
	return o.length ? ask('Secret Hatch: put which card from your hand at the bottom of your deck?', o, 'None') : null;
};
// (Bananacat) "Reveal the bottom card of your deck. If it's a blue card, wipe out all pets on the Canvas."
EFFECT.blueberryFlavor = (S, e) => {
	const P = P_(S, e.who); if (!P.deck.length) return null;
	const c = S.cards[P.deck[0]].c;
	ev(S, { t: 'bottom', uid: e.uid, seat: e.who, c });
	if (c === 'B') EFFECT.destruction(S, e);
	return null;
};
// (Lava Survivors) "Choose 3 spots on the Canvas. Pets can't move to those spots." (While it is on: sweep.)
EFFECT.shrinkTheLava = (S, e) => {
	if (!powerOn(S, e.uid, 'shrinkTheLava')) return null;
	const L = (S.pw.lava = S.pw.lava || {}), got = (L[e.uid] = L[e.uid] || []);
	if ('pick' in e) { const c = take(e); if (WHEEL.includes(c) && !got.includes(c)) { got.push(c); ev(S, { t: 'lava', uid: e.uid, spot: c }); } }
	if (got.length >= 3) return null;
	return ask(`Shrink the Lava!: which spot turns to lava? (${got.length + 1} of 3)`, WHEEL.filter((c) => !got.includes(c)).map((c) => ({ label: COLOR_NAME[c], v: c })));
};
// (Pebble) "Pebble can't be splatted, painted, moved, or wiped out until your next turn."
EFFECT.withdraw = (S, e) => { if (inPlay(S, e.uid)) { (S.pw.withdrawn = S.pw.withdrawn || {})[e.uid] = e.who; ev(S, { t: 'withdraw', uid: e.uid }); } return null; };
// ---- the third printing, batch 2 (rules 16)
EFFECT.gentleGlide = EFFECT.floatingCarrot;   // (Fluffy: Playtime's words)
EFFECT.thunk = (S, e) => (powerOf(S, e.uid, 'thunk') ? EFFECT.hide(S, e) : null);   // (Cocororo: "Hide Cocororo under another pet." Not the golem's: revealed, Moonlight may have turned it first)
EFFECT.moonlight = transformStep;             // (Cocororo: revealed, it turns into the golem)
// (Fluffy) "Scrap 1 card from a Rival's hand, then transform Fluffy into Lighty!" The card is one at random: hands are hidden.
EFFECT.zap = (S, e) => {
	if (!e.st) {
		const r = pickRival(S, e, "Zap!: scrap 1 card from whose hand?", (rv) => {
			const H = P_(S, rv).hand; if (!H.length) return;
			const rr = makeRng(0).at(S.rng), cid = H.splice(Math.floor(rr() * H.length), 1)[0]; S.rng = rr.state();
			P_(S, S.cards[cid].owner).scrap.push(cid);
			ev(S, { t: 'zaphand', uid: e.uid, seat: rv, c: S.cards[cid].c });
		});
		if (r) return r;
		e.st = 1;
	}
	return transformStep(S, e);
};
// (Cookie Man) "Cookie Man throws 1 color at any pet." One of his own colors (a Color Card on him), at any Pet in play.
EFFECT.chocolateChipBlaster = (S, e) => {
	if (!inPlay(S, e.uid)) return null;
	const ks = [0, 1].filter((k) => S.pets[e.uid].slots[k].length);
	if (e.slot == null) {
		if (!ks.length) return null;
		if (ks.length === 1) e.slot = ks[0];
		else if ('pick' in e) { e.slot = take(e); if (e.slot == null) return null; }
		else return ask('Chocolate Chip Blaster: throw which of Cookie Man\'s colors?', ks.map((k) => ({ label: `${topC(S, e.uid, k)} (${SYM[k]})`, v: k })), 'None');
	}
	if (!S.pets[e.uid].slots[e.slot].length) return null;   // (the color is gone meanwhile)
	if (!('pick' in e)) {
		const c = S.cards[topOf(S.pets[e.uid].slots[e.slot])].c;
		return ask(`Chocolate Chip Blaster: throw the ${COLOR_NAME[c]} at which Pet?`, allInPlay(S).filter((u) => u !== e.uid && !guardedFrom(S, e.who, u) && !unsplat(S, u)).flatMap((u) => [0, 1].map((k) => ({ label: `at ${petLabel(S, u)}, ${SYM[k]}`, v: { uid: u, slot: k } }))), 'None');
	}
	const v = take(e);
	if (!v || !inPlay(S, v.uid) || !S.pets[e.uid].slots[e.slot].length) return null;
	const cid = S.pets[e.uid].slots[e.slot].pop();
	settle(S, e.uid);   // (throwing happens first: the thrower's own colors change)
	powerThrow(S, e.who, e.uid, cid, v.uid, v.slot);
	return null;
};
// (Cookie Man) "Move 1 pet off the Canvas and take all of its colors." Off the Canvas, then every color on it into the hand.
EFFECT.chocolateKick = (S, e) => {
	if ('pick' in e) {
		const u = take(e);
		if (u && whereIs(S, u).zone === 'canvas' && !stuck(S, u)) {
			ev(S, { t: 'shove', uid: e.uid, hit: u }); pushOff(S, e.uid, u);
			for (let n = 0; n < 12 && notWiped(S, u) && (S.pets[u].slots[0].length || S.pets[u].slots[1].length); n++) takeCard(S, e.who, u, S.pets[u].slots[1].length ? 1 : 0, 'Chocolate Kick');
		}
		return null;
	}
	return ask('Chocolate Kick: move which Pet off the Canvas (and take its colors)?', canvasTops(S).filter((u) => !guardedFrom(S, e.who, u, false) && !stuck(S, u)).map((u) => ({ label: petLabel(S, u), v: u })), 'None');
};
/**
 * The end of a turn. Soak Up the Sun (Palee): "If Palee is not painted at the end of your turn: take 1 color from your scrap
 * pile and paint Palee with it." It is asked before the turn passes; the turn passes when it is answered (S.ending).
 */
function closeTurn(S) {
	if (S.over) return;
	if (PW(S) && !S.ending) {
		const seat = curPlayer(S).seat, P = P_(S, seat);
		for (const u of withPower(S, 'soakUpTheSun')) if (S.pets[u].owner === seat && !painted(S, u) && P.scrap.some((c) => S.cards[c].c !== 'N')) S.q.push({ key: 'soakUpTheSun', name: 'Soak Up the Sun', uid: u, who: seat });
		// Death Stare (Dark Fuzzybear): "At the end of your turn, if Dark Fuzzybear didn't move this turn: wipe out 1 pet."
		if (S.rev >= 12) for (const u of withPower(S, 'deathStare')) if (S.pets[u].owner === seat && !(S.used.moved || []).includes(u)) S.q.push({ key: 'deathStare', name: 'Death Stare', uid: u, who: seat });
		if (S.q.length) { S.ending = true; resolve(S); checkWin(S); if (S.choice || S.pending || S.over) return; }
	}
	delete S.ending;
	endTurn(S);
}
/** What to do when a seat must act and will not (a computer with nothing better, a player out of time). */
export const idleAction = (S) => (S.choice ? { t: 'choose', i: S.choice.opts.length - 1 } : S.pending ? { t: 'let' } : { t: 'pass' });

// ---------------------------------------------------------------- what may be done
/** Who must answer now: the seat to act ('play'), or the seat asked about a Newspaper ('react'). */
export const toAct = (S) => (S.over ? null : S.choice ? S.choice.seat : S.pending ? S.pending.ask[0] : curPlayer(S).seat);
const isMine = (S, seat, uid) => !!S.pets[uid] && allies(S, seat, S.pets[uid].owner);   // (Tag-Team: a partner's Pets too)
const handCard = (P, cid) => P.hand.includes(cid);
/**
 * Why this action can't be taken by `seat` now (a string), or null.
 *   { t: 'paint', pet, slot (0|1), card }        a card from your Hand onto 1 of your Pets in play
 *   { t: 'move', pet, to? }                       1 of your Palette Pets to its color's Canvas spot (to: which, for an "either" Pet)
 *   { t: 'throw', from, slot, to, toSlot }        the top card of one of your Pet's symbols onto another Pet
 *   { t: 'extra', pet, spot }                     an Extra Pet onto an open Palette spot (free)
 *   { t: 'heal', pet, card }                      (White Card Healing) a white card heals 1 of your wiped-out Pets (free)
 *   { t: 'pass' }                                 end your turn
 *   { t: 'paper', card } | { t: 'let' }           asked about a Newspaper: use it, or let the throw land
 *   { t: 'concede' }                              leave the match (any time)
 *   { t: 'choose', i }                            (Pet Powers) answer a power's question: option i of S.choice.opts
 *   { t: 'retreat', pet }                         (Pet Powers: Fly Around) a Pet from the Canvas back to its Palette
 */
export function why(S, seat, a) {
	if (!a || typeof a.t !== 'string') return 'not an action';
	if (S.over) return 'the game is over';
	const P = P_(S, seat);
	if (!P) return 'no such player';
	if (a.t === 'concede') return P.out ? 'you are out' : null;
	if (P.out) return 'you are out';
	if (S.choice) {
		if (S.choice.seat !== seat) return 'waiting on another player';
		if (a.t !== 'choose') return 'answer the power first';
		return Number.isInteger(a.i) && a.i >= 0 && a.i < S.choice.opts.length ? null : 'no such choice';
	}
	if (S.pending) {
		if (S.pending.ask[0] !== seat) return 'waiting on another player';
		if (a.t === 'let') return null;
		if (a.t === 'paper') return handCard(P, a.card) && S.cards[a.card].c === 'N' ? null : 'that is not a Newspaper in your hand';
		return 'answer the throw first';
	}
	if (curPlayer(S).seat !== seat) return 'it is not your turn';
	if (a.t === 'pass') return null;
	if (a.t === 'paint') {
		if (S.used.paint) return 'you have painted this turn';
		if (!handCard(P, a.card)) return 'that card is not in your hand';
		if (S.cards[a.card].c === 'N') return 'a Newspaper is not a color';
		if (cursed(S, seat, S.cards[a.card].c)) return `you can't paint with ${COLOR_NAME[S.cards[a.card].c]} for the rest of the game (Creepy Tea Fireworks)`;
		if (barred(S, seat, S.cards[a.card].c)) return `you can't paint with ${COLOR_NAME[S.cards[a.card].c]} until your Rival's next turn (Shy Smile)`;
		if (!isMine(S, seat, a.pet)) return 'you can only paint your own Pets';
		if (!inPlay(S, a.pet)) return 'that Pet is not in play';
		if (withdrawn(S, a.pet)) return `${nameOf(S, a.pet)} can't be painted until its painter's next turn (Withdraw)`;
		if (a.slot !== 0 && a.slot !== 1) return 'choose a swatch';
		return null;
	}
	if (a.t === 'move') {
		if (!isMine(S, seat, a.pet)) return 'that is not your Pet';
		if (PW(S) && powerOn(S, a.pet, 'hideAway')) return `${nameOf(S, a.pet)} can't move or throw colors (Hide Away)`;
		if (withdrawn(S, a.pet)) return `${nameOf(S, a.pet)} can't be moved until its painter's next turn (Withdraw)`;
		{ const by = PW(S) && S.pw.bliz && Object.keys(S.pw.bliz).find((k) => !allies(S, k, S.pets[a.pet].owner)); if (by) return `${P_(S, by).name}'s Rivals can't move to the Canvas until ${P_(S, by).name}'s next turn (Max Blizzard)`; }
		if (S.used.move && !freeMove(S, a.pet)) return 'you have moved this turn';
		const w = whereIs(S, a.pet);
		if (w.zone !== 'palette' || !w.top) return 'only a Pet on your Palette can move to the Canvas';
		const m = trueColor(S, a.pet);
		if (!m.cs.length) return `its true color (${m.name}) is not on the Canvas`;
		if (a.to !== undefined && !m.cs.includes(a.to)) return `it can't go to that spot (it is ${m.name})`;
		if (a.to === undefined && m.cs.length > 1) return `choose its spot: ${m.name}`;
		const c = a.to !== undefined ? a.to : m.cs[0];
		if (lavaSpot(S, c)) return `the ${COLOR_NAME[c]} spot is lava: no Pet can move there (Shrink the Lava!)`;
		if (blockedFor(S, c, a.pet)) return `the ${COLOR_NAME[c]} spot has ${nameOf(S, S.pw.blocked[c])}'s little footprints: no other Pet can move there`;
		return null;
	}
	if (a.t === 'retreat') {
		if (!PW(S) || !isMine(S, seat, a.pet) || !powerOn(S, a.pet, 'flyAround')) return 'only a Pet with Fly Around can do that';
		const w = whereIs(S, a.pet);
		if (w.zone !== 'canvas' || !w.top) return 'it is not on the Canvas';
		if ((S.used.free || []).includes(a.pet)) return 'it has flown this turn';
		if (stuck(S, a.pet)) return `${nameOf(S, a.pet)} can't be moved off the Canvas (Sticky Caramel)`;
		return null;
	}
	if (a.t === 'throw') {
		if (S.used.throw) return 'a Pet has thrown this turn';
		if (!isMine(S, seat, a.from) || !inPlay(S, a.from)) return 'choose 1 of your Pets in play';
		if (PW(S) && powerOn(S, a.from, 'hideAway')) return `${nameOf(S, a.from)} can't move or throw colors (Hide Away)`;
		if (a.slot !== 0 && a.slot !== 1) return 'choose a swatch';
		if (!S.pets[a.from].slots[a.slot].length) return 'there is no throwable swatch (a Color Card) there to throw';
		if (!S.pets[a.to] || !inPlay(S, a.to)) return 'choose a Pet in play to throw at';
		if (a.to === a.from) return 'a Pet cannot throw at itself';
		if (a.toSlot !== 0 && a.toSlot !== 1) return 'choose which swatch it lands on';
		const fw = whereIs(S, a.from), tw = whereIs(S, a.to);
		if (mischiefOf(S, a.from) && !allies(S, S.pets[a.from].owner, S.pets[a.to].owner)) return `${nameOf(S, a.from)} can only throw colors at its teammates (Midnight Mischief)`;
		// Dimension Clash (Omni): "Pets on the Palette can only throw colors at pets on other players' Palettes." (It replaces
		// the rule below while it is on.)
		if (fw.zone === 'palette' && PW(S) && S.rev >= 10 && withPower(S, 'dimensionClash').length) { if (!(tw.zone === 'palette' && S.pets[a.to].owner !== S.pets[a.from].owner)) return "from the Palette a Pet can only throw at Pets on other players' Palettes (Dimension Clash)"; }
		else if (fw.zone === 'palette' && !(tw.zone === 'canvas' || (tw.zone === 'palette' && allies(S, seat, S.pets[a.to].owner)))) return 'from your Palette a Pet can only throw at the Canvas or your own Palette';
		if (PW(S)) {
			if (!throwable(S, S.cards[topOf(S.pets[a.from].slots[a.slot])].c)) return 'only warm colors can be thrown (Sunny Day)';
			const g = guardedFrom(S, seat, a.to); if (g) return g;
			const tc = S.cards[topOf(S.pets[a.from].slots[a.slot])].c;
			if (wardOf(S, S.pets[a.to].owner) === tc) return `${P_(S, S.pets[a.to].owner).name}'s Pets can't be splatted by ${COLOR_NAME[tc]} until their next turn (Flutter By)`;
			const us = unsplat(S, a.to, tc); if (us) return us;
		}
		return null;
	}
	if (a.t === 'extra') {
		if (!isMine(S, seat, a.pet) || whereIs(S, a.pet).zone !== 'extra') return 'that is not 1 of your Extra Pets';
		if (!Number.isInteger(a.spot) || a.spot < 0 || a.spot >= PALETTE || P_(S, S.pets[a.pet].owner).palette[a.spot].length) return 'choose an open spot on your Palette';
		return null;
	}
	if (a.t === 'heal') {
		if (!S.opts.whiteHeal) return 'not with these rules';
		if (noHeal(S)) return "Pets can't be healed (Bad Vibes)";
		if (!isMine(S, seat, a.pet) || whereIs(S, a.pet).zone !== 'wiped') return 'choose 1 of your wiped-out Pets';
		if (!handCard(P, a.card) || S.cards[a.card].c !== 'W') return 'it takes a white card from your hand';
		return null;
	}
	return 'no such action';
}
/**
 * Take an action. -> the reason it was refused (a string, and nothing changed), or null.
 * A refused action changes nothing, so every device and the server agree.
 */
export function act(S, seat, a) {
	const no = why(S, seat, a);
	if (no) return no;
	S.n++;
	if (a.t !== 'pass' && a.t !== 'let') S.idle = 0;
	const P = P_(S, seat);
	if (a.t === 'concede') { ev(S, { t: 'concede', seat }); if (PW(S)) { if (S.choice && S.choice.seat === seat) S.choice = null; S.q = S.q.filter((e) => e.who !== seat); } knockOut(S, P, 'concede'); post(S); return null; }
	if (a.t === 'choose') { const e = S.q[0]; e.pick = S.choice.opts[a.i].v; S.choice = null; resolve(S); post(S); checkWin(S); if (S.ending && !S.choice && !S.pending && !S.over) closeTurn(S); else afterAction(S); return null; }
	if (a.t === 'let' || a.t === 'paper') { answer(S, seat, a); return null; }
	if (a.t === 'pass') { ev(S, { t: 'pass', seat }); if (!Object.keys(S.used).length) stallTick(S); else S.idle = 0; if (!S.over) closeTurn(S); return null; }
	if (a.t === 'extra') { takeOut(S, a.pet); P_(S, S.pets[a.pet].owner).palette[a.spot].push(a.pet); ev(S, { t: 'extra', uid: a.pet, spot: a.spot }); if (S.rev >= 19) { settle(S, a.pet); checkWin(S); } post(S); return null; }   // (rev 19: checked as it comes into play)
	if (a.t === 'heal') { P.hand.splice(P.hand.indexOf(a.card), 1); P.scrap.push(a.card); const O = P_(S, S.pets[a.pet].owner); O.wiped.splice(O.wiped.indexOf(a.pet), 1); O.extra.push(a.pet); ev(S, { t: 'heal', uid: a.pet }); post(S); return null; }
	if (a.t === 'retreat') { (S.used.moved = S.used.moved || []).push(a.pet); (S.used.free = S.used.free || []).push(a.pet); ev(S, { t: 'retreat', uid: a.pet }); toPalette(S, a.pet); checkWin(S); post(S); afterAction(S); return null; }
	if (a.t === 'paint') {
		S.used.paint = true;
		P.hand.splice(P.hand.indexOf(a.card), 1);
		S.pets[a.pet].slots[a.slot].push(a.card);
		ev(S, { t: 'paint', seat, uid: a.pet, slot: a.slot, c: S.cards[a.card].c });
		settle(S, a.pet, S.cards[a.card].c);
		lavaPaint(S, a.pet, S.cards[a.card].c);
	} else if (a.t === 'move') {
		const free = freeMove(S, a.pet);   // (Shadow Sneak / Fly Around: without using the turn's Move)
		const c = a.to !== undefined ? a.to : trueColor(S, a.pet).cs[0];
		if (free) (S.used.free = S.used.free || []).push(a.pet);
		else { S.used.moves = (S.used.moves || 0) + 1; if (S.used.moves >= moveLimit(S)) S.used.move = true; if (S.teams) S.tmove = S.used.moves; }
		goCanvas(S, seat, a.pet, c, free ? { free: true } : {});
	} else if (a.t === 'throw') {
		S.used.throw = true;
		const cid = S.pets[a.from].slots[a.slot].pop();
		ev(S, { t: 'throw', seat, uid: a.from, to: a.to, toSlot: a.toSlot, c: S.cards[cid].c });
		const to = redirect(S, seat, a.to);   // (Upstander)
		const late = S.rev >= 19;   // (rev 19, the maker's order: the thrower's own move comes after the splat it threw)
		if (!late) settle(S, a.from);   // (throwing happens first: the thrower's own colors change)
		checkWin(S);
		if (S.over) { P_(S, S.cards[cid].owner).scrap.push(cid); return null; }
		struck(S, a.from, to);   // (Lighty: the thrower is wiped out; its color still flies)
		// a Newspaper can stop it: everyone else holding one is asked, in turn order from the thrower
		const ask = [];
		for (let k = 1; k <= S.players.length; k++) { const Q = S.players[(S.cur + k) % S.players.length]; if (!Q.out && Q.seat !== seat && Q.hand.some((x) => S.cards[x].c === 'N')) ask.push(Q.seat); }
		if (ask.length && inPlay(S, to)) { S.pending = { by: seat, card: cid, to, toSlot: a.toSlot, ask, from: a.from, ...(late ? { late: 1 } : {}) }; S.phase = 'react'; post(S); return null; }
		land(S, cid, to, a.toSlot, a.from);
		if (late && inPlay(S, a.from)) settle(S, a.from);
	}
	checkWin(S);
	post(S);
	afterAction(S);
	return null;
}
/** A thrown color lands. `from`: the Pet that threw it (rules rev 10: a splat knows its thrower), or null. */
function land(S, cid, to, toSlot, from = null) {
	if (!inPlay(S, to)) { P_(S, S.cards[cid].owner).scrap.push(cid); ev(S, { t: 'miss', c: S.cards[cid].c }); return; }   // (the target left play meanwhile)
	if (powerOn(S, to, 'electricForceField') || powerOn(S, to, 'solidGoldArmor')) { P_(S, S.cards[cid].owner).scrap.push(cid); ev(S, { t: 'zap', uid: to, c: S.cards[cid].c }); return; }
	// Lava Flow (Raiyofo): "If Raiyofo is the only pet on the Canvas: scrap any color thrown at Raiyofo."
	if (PW(S) && S.rev >= 11 && powerOn(S, to, 'lavaFlow')) { const tops = canvasTops(S); if (tops.length === 1 && tops[0] === to) { P_(S, S.cards[cid].owner).scrap.push(cid); ev(S, { t: 'lavaflow', uid: to, c: S.cards[cid].c }); return; } }
	// None Shall Pass (Crimson Knight): "If a Rival's pet throws a color at a pet on your Palette: scrap that color, then wipe
	// out that Rival's pet."
	if (PW(S) && S.rev >= 13 && from && S.pets[from] && whereIs(S, to).zone === 'palette') {
		const knight = withPower(S, 'noneShallPass').find((k) => allies(S, S.pets[k].owner, S.pets[to].owner) && !allies(S, S.pets[k].owner, S.pets[from].owner));
		if (knight) {
			P_(S, S.cards[cid].owner).scrap.push(cid);
			ev(S, { t: 'nonepass', uid: knight, hit: from, c: S.cards[cid].c });
			if (notWiped(S, from)) { if (shielded(S, from)) ev(S, { t: 'saved', uid: from }); else wipe(S, from, 'power'); }
			return;
		}
	}
	S.pets[to].slots[toSlot].push(cid);
	ev(S, { t: 'splat', uid: to, slot: toSlot, c: S.cards[cid].c });
	// Midnight Mischief (Bad Evening): "If Bad Evening splats a Rival's pet: that pet can only throw colors at its teammates
	// for the rest of the game." (A power, so before the wipe-out the splat may bring.)
	if (PW(S) && S.rev >= 10 && from && S.pets[from] && powerOn(S, from, 'midnightMischief') && !allies(S, S.pets[from].owner, S.pets[to].owner)) {
		(S.pw.mischief = S.pw.mischief || {})[to] = 1;
		ev(S, { t: 'mischief', uid: from, hit: to });
	}
	// Void Claws (Skratch): "If a Rival's pet splats Skratch: that pet is wiped out."
	if (PW(S) && S.rev >= 12 && from && S.pets[from] && notWiped(S, from) && powerOn(S, to, 'voidClaws') && !allies(S, S.pets[from].owner, S.pets[to].owner)) {
		ev(S, { t: 'voidclaws', uid: to, hit: from });
		if (shielded(S, from)) ev(S, { t: 'saved', uid: from }); else wipe(S, from, 'power');
	}
	// THE ORDER OF EVENTS when a color lands (the game's maker, 2026-12-08): 1 the blend changes, 2 powers, 3 wipe-outs,
	// 4 moves. So a power that answers the splat comes before the wipe-out the new blend would bring:
	//   Found You! (Cosmo): "If Cosmo is splatted: transform Cosmo into Baaz!" The cards on him are scrapped with the
	//     transform, so a splat that would have wiped Cosmo out leaves Baaz standing.
	//   Thud (Rockball): "can only be wiped out by being splatted with orange": an orange splat wipes it out, whatever blend.
	if (PW(S) && powerOn(S, to, 'foundYou')) { ev(S, { t: 'power', uid: to, seat: S.pets[to].owner, name: 'Found You!' }); transform(S, to); return; }
	if (PW(S) && powerOn(S, to, 'thud') && S.cards[cid].c === 'O') { if (shielded(S, to, true)) ev(S, { t: 'saved', uid: to }); else { wipe(S, to, 'thud'); return; } }
	settle(S, to, S.cards[cid].c);
}
function answer(S, seat, a) {
	const pd = S.pending, P = P_(S, seat);
	if (a.t === 'paper') {
		P.hand.splice(P.hand.indexOf(a.card), 1); P.scrap.push(a.card);
		P_(S, S.cards[pd.card].owner).scrap.push(pd.card);
		ev(S, { t: 'paper', seat, uid: pd.to });
		S.pending = null; S.phase = 'play';
	} else {
		pd.ask.shift();
		if (pd.ask.length) return;
		S.pending = null; S.phase = 'play';
		land(S, pd.card, pd.to, pd.toSlot, pd.from || null);
	}
	if (pd.late && pd.from && inPlay(S, pd.from)) settle(S, pd.from);   // (rev 19: the thrower moves after its color has landed, or been stopped)
	checkWin(S);
	post(S);
	if (S.ending && !S.choice && !S.pending && !S.over) closeTurn(S); else afterAction(S);
}
function afterAction(S) {
	if (S.over || S.pending || S.choice) return;
	if (curPlayer(S).out) return;
	if (S.ending) return;
	if (ACTIONS.every((k) => S.used[k])) { ev(S, { t: 'pass', seat: curPlayer(S).seat, auto: true }); closeTurn(S); }
}

// ---------------------------------------------------------------- every legal action (the computer players and tests)
export function legal(S, seat) {
	if (S.over) return [];
	const P = P_(S, seat), out = [];
	if (!P || P.out) return out;
	const add = (a) => { if (!why(S, seat, a)) out.push(a); };
	if (S.choice) { if (S.choice.seat === seat) S.choice.opts.forEach((_, i) => out.push({ t: 'choose', i })); return out; }
	if (S.pending) { if (S.pending.ask[0] === seat) { add({ t: 'let' }); for (const c of P.hand) if (S.cards[c].c === 'N') { add({ t: 'paper', card: c }); break; } } return out; }
	if (curPlayer(S).seat !== seat) return out;
	const mine = Object.values(S.pets).filter((p) => allies(S, seat, p.owner)).map((p) => p.uid);
	const playing = Object.keys(S.pets).filter((u) => inPlay(S, u));
	const seen = new Set();
	for (const cid of P.hand) { const c = S.cards[cid].c; if (seen.has(c)) continue; seen.add(c); for (const u of mine) for (const slot of [0, 1]) add({ t: 'paint', pet: u, slot, card: cid }); }
	for (const u of mine) { const cs = trueColor(S, u).cs; if (cs.length > 1) for (const to of cs) add({ t: 'move', pet: u, to }); else add({ t: 'move', pet: u }); }
	if (PW(S)) for (const u of mine) add({ t: 'retreat', pet: u });
	for (const u of mine) for (const slot of [0, 1]) for (const to of playing) for (const toSlot of [0, 1]) add({ t: 'throw', from: u, slot, to, toSlot });
	for (const s of sideOf(S, seat)) for (const u of P_(S, s).extra) for (let i = 0; i < PALETTE; i++) add({ t: 'extra', pet: u, spot: i });
	if (S.opts.whiteHeal) { const w = P.hand.find((c) => S.cards[c].c === 'W'); if (w) for (const s of sideOf(S, seat)) for (const u of P_(S, s).wiped) add({ t: 'heal', pet: u, card: w }); }
	add({ t: 'pass' });
	return out;
}

// ---------------------------------------------------------------- the view (a player sees their own hand; nobody else's)
/**
 * What a seat sees (null: a spectator of nobody in particular sees no hand). Every Pet shows its colors and where it is;
 * hands are counts except your own; decks are counts. A page draws ONLY from this.
 */
export function view(S, seat = null) {
	const petView = (u) => { const p = S.pets[u], d = petData(S, u), m = trueColor(S, u); return { uid: u, id: p.id, name: d.name, by: petById(p.id).by, owner: p.owner, printed: d.c.slice(), colors: colorsOf(S, u), stacks: p.slots.map((st) => st.length), color: m.c, spots: m.cs.slice(), wipeRisk: m.wipe, hue: m.hex, shade: m.name,
		...(p.f ? { f: 1 } : {}), ...(p.w ? { wear: p.w } : {}), ...(PW(S) && d.powers ? { powers: d.powers.map((x) => ({ key: x.key, name: x.name, text: x.text, type: x.type, banner: x.banner, ...(x.transform ? { transform: true } : {}), ...(x.assumed ? { assumed: x.assumed.slice() } : {}), on: powerOn(S, u, x.key) })) } : {}), ...(PW(S) && S.pw.hidden[u] ? { hidden: true } : {}) }; };
	// Lightning Glow (Mia): "Your Rivals play with their hands revealed." Those hands' colors are shown to everybody.
	const glow = PW(S) ? [...withPower(S, 'lightningGlow'), ...(S.rev >= 13 ? withPower(S, 'endlessWatch') : [])].map((u) => S.pets[u].owner) : [];   // (and Endless Watch, Crimson Knight)
	// Glow (Mush-Kit): its painter looks at each Rival's hand, for the rest of that turn; nobody else sees them.
	const peek = PW(S) && seat && S.pw.peek && S.pw.peek[seat] === S.turn;
	const bared = (P) => glow.some((o) => !allies(S, o, P.seat)) || (peek && !allies(S, seat, P.seat));
	return {
		game: 'rpets', rev: S.rev, seed: S.seed, opts: { ...S.opts }, turn: S.turn, cur: curPlayer(S).seat, used: { ...S.used, ...(S.used.free ? { free: S.used.free.slice() } : {}) }, phase: S.phase, over: S.over ? JSON.parse(JSON.stringify(S.over)) : null, n: S.n, me: seat,
		teams: S.teams ? S.teams.map((t) => t.slice()) : null,
		pw: PW(S) ? { muted: { ...S.pw.muted }, blocked: { ...S.pw.blocked }, guard: { ...S.pw.guard }, hidden: { ...S.pw.hidden }, noWipe: S.pw.noWipe, ...(S.pw.ward ? { ward: { ...S.pw.ward } } : {}), ...(S.pw.bar ? { bar: { ...S.pw.bar } } : {}),
			...['mischief', 'bliz', 'beam', 'chill', 'withdrawn', 'at'].reduce((o, k) => (S.pw[k] ? { ...o, [k]: { ...S.pw[k] } } : o), {}), ...(S.pw.lava ? { lava: Object.fromEntries(Object.entries(S.pw.lava).map(([k, v]) => [k, v.slice()])) } : {}), ...(S.pw.curse ? { curse: Object.fromEntries(Object.entries(S.pw.curse).map(([k, v]) => [k, v.slice()])) } : {}) } : null,
		choice: S.choice ? { seat: S.choice.seat, uid: S.choice.uid, name: S.choice.name, prompt: S.choice.prompt, n: S.choice.opts.length, opts: S.choice.seat === seat ? S.choice.opts.map((o) => o.label) : null } : null,
		toAct: toAct(S), pending: S.pending ? { by: S.pending.by, to: S.pending.to, toSlot: S.pending.toSlot, c: S.cards[S.pending.card].c, ask: S.pending.ask[0] } : null,
		canvas: Object.fromEntries(WHEEL.map((c) => [c, S.canvas[c].slice()])),
		players: S.players.map((P) => ({ seat: P.seat, name: P.name, cpu: P.cpu, out: P.out, deck: P.deck.length, scrap: P.scrap.map((c) => S.cards[c].c), handN: P.hand.length, ...(bared(P) ? { shown: P.hand.map((c) => S.cards[c].c) } : {}),
			hand: P.seat === seat ? P.hand.map((c) => ({ id: c, c: S.cards[c].c })) : null, palette: P.palette.map((st) => st.slice()), extra: P.extra.slice(), wiped: P.wiped.slice(), onCanvas: onCanvas(S, P.seat).length,
			sideOnCanvas: sideOnCanvas(S, P.seat).length })),
		pets: Object.fromEntries(Object.keys(S.pets).map((u) => [u, petView(u)])),
		log: S.log.slice(-30),
	};
}
/**
 * A match good enough to ask why() / legal() about, rebuilt from a seat's VIEW (an online page holds only its view): the
 * Pets where they are, each symbol's stack (its top card's color; what lies under it is not needed), the seat's own hand,
 * the turn and what is used. Other hands and every deck are empty: no rule of the seat's own actions reads them.
 */
export function fromView(V) {
	const S = { v: 1, rev: V.rev, seed: V.seed, opts: { ...V.opts }, players: [], pets: {}, cards: {}, canvas: {}, turn: V.turn, cur: 0, used: { ...V.used }, phase: V.phase,
		...(V.teams ? { teams: V.teams.map((t) => t.slice()), tmove: V.used.moves || !!V.used.move } : {}),
		...(V.pw ? { pw: { prev: {}, alone: {}, muted: { ...V.pw.muted }, blocked: { ...V.pw.blocked }, guard: { ...V.pw.guard }, hidden: { ...V.pw.hidden }, noWipe: !!V.pw.noWipe, ...(V.pw.ward ? { ward: { ...V.pw.ward } } : {}), ...(V.pw.bar ? { bar: { ...V.pw.bar } } : {}),
			...['mischief', 'bliz', 'beam', 'chill', 'withdrawn', 'at'].reduce((o, k) => (V.pw[k] ? { ...o, [k]: { ...V.pw[k] } } : o), {}), ...(V.pw.lava ? { lava: Object.fromEntries(Object.entries(V.pw.lava).map(([k, v]) => [k, v.slice()])) } : {}), ...(V.pw.curse ? { curse: Object.fromEntries(Object.entries(V.pw.curse).map(([k, v]) => [k, v.slice()])) } : {}) }, q: [] } : {}),
		choice: V.choice ? { seat: V.choice.seat, uid: V.choice.uid, name: V.choice.name, prompt: V.choice.prompt, opts: Array.from({ length: V.choice.n }, (_, i) => ({ label: V.choice.opts ? V.choice.opts[i] : '', v: null })) } : null,
		pending: V.pending ? { by: V.pending.by, to: V.pending.to, toSlot: V.pending.toSlot, card: 'pend', ask: [V.pending.ask] } : null, over: V.over, n: V.n, log: [] };
	if (V.pending) S.cards.pend = { id: 'pend', c: V.pending.c, owner: V.pending.by };
	let k = 0;
	for (const pv of Object.values(V.pets)) {
		const slots = [0, 1].map((j) => { const st = []; for (let i = 0; i < pv.stacks[j]; i++) { const cid = 'v' + (k++); S.cards[cid] = { id: cid, c: pv.colors[j], owner: pv.owner }; st.push(cid); } return st; });
		S.pets[pv.uid] = { uid: pv.uid, id: pv.id, owner: pv.owner, slots, ...(pv.f ? { f: 1 } : {}), ...(pv.wear ? { w: pv.wear } : {}) };
	}
	for (const c of WHEEL) S.canvas[c] = (V.canvas[c] || []).slice();
	V.players.forEach((p, i) => {
		const hand = (p.hand || []).map((h) => { S.cards[h.id] = { id: h.id, c: h.c, owner: p.seat }; return h.id; });
		S.players.push({ seat: p.seat, name: p.name, cpu: p.cpu, deck: [], hand, scrap: [], palette: p.palette.map((st) => st.slice()), extra: p.extra.slice(), wiped: p.wiped.slice(), out: p.out });
		if (p.seat === V.cur) S.cur = i;
	});
	return S;
}
/** A line for the live list: whose turn, and how many on the Canvas. */
export function label(S) {
	if (S.over) { if (S.teams && S.over.winners && S.over.winners.length) return S.over.winners.map((s) => P_(S, s).name).join(' & ') + ' won'; const w = P_(S, S.over.winner); return (w ? w.name : 'Nobody') + ' won'; }
	if (S.teams) return `Turn ${S.turn} · ` + S.teams.filter((t) => sideLive(S, t)).map((t) => t.map((s) => P_(S, s).name).join(' & ') + ` ${sideOnCanvas(S, t[0]).length}/3`).join(' · ');
	return `Turn ${S.turn} · ` + S.players.filter((p) => !p.out).map((p) => `${p.name} ${onCanvas(S, p.seat).length}/3`).join(' · ');
}

// ---------------------------------------------------------------- replays: a match is its setup + its actions
/** A match rebuilt from its recipe, k actions in (all by default): { setup, actions: [[seat, action]] }. */
export function replay(recipe, k = Infinity) {
	// A recipe recorded before rules revs were stamped on setups (no setup.rev) was played on rev 1.
	const S = newMatch(recipe.setup && recipe.setup.rev == null ? { ...recipe.setup, rev: 1 } : recipe.setup);
	if (!S) return null;
	const list = recipe.actions || [];
	for (let i = 0; i < list.length && i < k; i++) act(S, list[i][0], list[i][1]);
	return S;
}
export const clone = (S) => JSON.parse(JSON.stringify(S));
export { PETS, petById, ROSTER };
/** Is this Pet in the game (its card is done: pets.js ROSTER)? A team a painter picks, or a computer is dealt, is of these. */
export const playable = (id) => ROSTER.some((p) => p.id === id);
/**
 * A team of n Pets of the roster, none twice, by rnd() (0..1). `used` (a Set of ids, added to): Pets other painters
 * already have are left for last, so with 12 Pets and teams of 6 two painters share none, and a third or fourth painter
 * has some Pets another painter also has (each has their own cards; only a team may not hold one twice).
 */
export function dealTeam(rnd, used = new Set(), n = TEAM_SIZE) {
	const pick = (pool, out) => { while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); return out; };
	const ids = ROSTER.map((p) => p.id), out = pick(ids.filter((x) => !used.has(x)), []);
	pick(ids.filter((x) => !out.includes(x)), out);
	for (const x of out) used.add(x);
	return out;
}
