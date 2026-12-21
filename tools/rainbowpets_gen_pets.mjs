// tools/rainbowpets_gen_pets.mjs — writes rainbowpets/js/pets.js from the owner's Rainbow Pets sheet.
//   node tools/rainbowpets_gen_pets.mjs            (downloads the sheet's Starters and Gen 3 tabs, writes pets.js)
//   node tools/rainbowpets_gen_pets.mjs --check    (the same, but only says what would change)
//
// The Starters tab gives the 42 Pets (numbers 1-42, kept in order). The Gen 3 tab gives Pet Powers: a Gen 3 Pet that
// shares a Starter's name lends that Starter its powers (and its second form); one that does not is added after them
// (43 on), in sheet order.
//
// A power's COLOR BANNER and TYPE: THE SHEET WINS. If the sheet has a column for them (for power 1 of a form: "P1 Banner",
// "P1 Color" / "Colour" or "Power 1 Color", and "P1 Type" or "Power 1 Type"; the same with 2; and again after the second
// "Pet Name" for the transformed side), a filled cell is used as it is. Only where the sheet says nothing is the value
// taken from ASSUMED below (owner 2026-11-28: "make assumptions for color banner and type"; then "if the sheet gives each
// power's colour and type use that"). Each power records which of its two it had to assume: `assumed: ['banner', 'type']`.
// Banner cells: a BLEND's name (Saffron, Sky, …), its two swatches ("OY", "orange + yellow"), one color (red = 2 reds),
// or "none" / "any" / "always" for no banner. Type cells: Quick, Constant, If/Then.
//
// A BANNER IS A BLEND (the game's maker, 2026-12-08): both of the Pet's swatches, exactly. It is written as the two
// swatch letters in R O Y G B P W K order ('OY' Saffron, 'BW' Sky, 'YY' Yellow), or null for no banner.
//
// THE PRINTED CARDS WIN over the sheet and over ASSUMED (the maker, same day: the card images are the final word where
// they differ): CARDS below is what the Starter cards print for the powers this game has. Nothing of theirs is assumed.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHEET = '12Q740cV8ZELmOIAugUmjp2mAscBjWrmmuJEJGmDLOOI';
const TABS = { starters: 1329886457, gen3: 390341559 };
const OUT = path.join(ROOT, 'rainbowpets/js/pets.js');
// Slips of the keyboard in the sheet's descriptions, put right as they are read (the sheet is the maker's and is not
// ours to edit): [as typed, as meant]. Add to this when a new one turns up; the generator says which it used.
const TYPOS = [['raound', 'around']];
const spelledUsed = new Set();
const spelled = (t) => TYPOS.reduce((x, [bad, good]) => (x.includes(bad) ? (spelledUsed.add(bad + ' -> ' + good), x.split(bad).join(good)) : x), t);

// What the printed Starter cards say (the maker's card images, read 2026-12-08): power name -> [type, banner, text].
export const CARDS = {
	'Healing Sting': ['quick', 'BW', 'Heal 1 wiped-out pet.'], 'Health Care': ['constant', 'YW', "Pets can't be wiped out."],
	'Colorful Light': ['quick', 'OY', 'Move 1 of your wiped-out pets onto your Palette, then paint that pet.'], 'Sundown': ['quick', 'BP', 'Transform Sunset into Luna!'],
	'Shadow Sneak': ['constant', null, 'Luna can move to the Canvas at any time, if possible.'], 'Dark Star Pattern': ['constant', null, "Your pets that are painted with black can't be wiped out."],
	'Electric Force Field': ['ifthen', 'YW', 'If a pet throws a color at Narbubble: scrap that color.'], 'Lightning Strike': ['quick', 'PW', 'Scrap 1 color from a pet, then transform Narbubble!'],
	'Bubble Charge': ['quick', 'PW', "Take all the colors from each Rival's scrap pile and paint Bubbleshield with them."], 'Lightning Shield': ['ifthen', null, 'If Bubbleshield is wiped out: throw all of his colors at other pets.'],
	// (since rules rev 4: the powers of Mia, Seven Sisters / Blob and Banini / Golden Banini, as their cards print them. The
	// 4th item is the rev a power is played from: a match begun before it replays without it.)
	'Flying Friend': ['quick', 'BW', 'Heal 1 wiped-out pet.', 4], 'Lightning Glow': ['constant', 'YY', 'Your Rivals play with their hands revealed.', 4],
	'Four Seasons': ['quick', 'GG', 'Draw cards until you have 4 in your hand.', 4], 'Rainy Season': ['quick', 'GB', 'Transform Seven Sisters into Blob!', 4],
	'Boiling Water': ['ifthen', null, 'If Blob is on the Canvas and another pet moves to the Canvas: that pet is wiped out.', 4],
	'Flutter By': ['quick', 'YG', "Draw 1 card and reveal it. Your pets can't be splatted by that color until your next turn.", 4], 'Peel Press': ['quick', 'YY', 'Transform Banini into Golden Banini!', 4],
	'Solid Gold Armor': ['ifthen', 'YY', 'If a pet throws a color at Banini: scrap that color.', 4],
	// (since rules rev 5: Poppy / Sunshine Poppy, Palee, Lightning Ball / Rainbow Star)
	'Playtime': ['quick', 'RO', 'Move a color from 1 pet to another pet.', 5], 'Here Comes the Sun': ['quick', 'OY', 'Transform Poppy into Sunshine Poppy!', 5],
	'Flower Shield': ['constant', null, "Rival pets can't make you or your pets scrap any cards.", 5],
	'Petal Fly': ['ifthen', null, 'If Palee is painted: she can move to the Canvas at any time, if possible.', 5],
	'Soak Up the Sun': ['ifthen', null, 'If Palee is not painted at the end of your turn: take 1 color from your scrap pile and paint Palee with it.', 5],
	'Super Lightning Strike': ['quick', 'RY', 'Choose 1 player. Scrap 1 color from 2 of their pets.', 5], 'Thunder Clouds': ['quick', 'BK', 'Transform Lightning Ball into Rainbow Star!', 5],
	'Make Hearts': ['quick', 'RO', 'Take 1 color from your scrap pile and paint a pet with it.', 5],
	'Rainbow World': ['ifthen', null, 'If you have at least 1 red, orange, yellow, green, blue, and purple card in your hand: you win the game!', 5],
	// (since rules rev 6: Furball / Rockball, Cosmo / Baaz, Crinkle / Crokle. The card prints "ROCK STAR!"; the sheet, "Rock Star".)
	'Shy Smile': ['quick', 'YG', "Draw 1 card and reveal it. Your Rivals can't paint with that color until your next turn.", 6], 'Rock Star': ['quick', 'OY', 'Transform Furball into Rockball!', 6],
	'Thud': ['constant', null, 'Rockball can only be wiped out by being splatted with orange.', 6], 'Coast is Clear': ['quick', 'GB', 'Transform Rockball into Furball!', 6],
	'Hide Away': ['constant', null, "Cosmo can't move or throw colors.", 6], 'Found You!': ['ifthen', null, 'If Cosmo is splatted: transform Cosmo into Baaz!', 6],
	'Throw Hands': ['quick', 'RB', 'Move 1 pet off the Canvas. If that pet has any color cards on it, it is wiped out.', 6], 'Car Crash': ['ifthen', null, 'If Baaz moves to the Canvas: move 1 other pet off the Canvas.', 6],
	'Switchmo': ['quick', 'OP', 'Choose 2 pets. They swap colors with each other.', 6], 'Painto': ['quick', 'RP', 'Paint 1 pet, then transform Crinkle into Crokle!', 6],
	'Blowboom': ['quick', 'RP', 'Move all pets off the Canvas.', 6], 'Topow': ['ifthen', null, 'If another pet tries to cover Crokle: Crokle covers that pet instead.', 6],
	// (the maker's second printing, uploaded 2026-12-18: 18 new Pets, read from the card images. Played from rules rev 10 on;
	// each joins the game when its powers are built: NOT_BUILT. A banner is read off its 2 swatch symbols: Crimson Knight's
	// "Orange" is red + yellow, Sword of Ragnorok's is 2 oranges. A name two cards share gets "(Pet)" after it: the key is
	// its own, the card's name is shown.)
	'None Shall Pass': ['ifthen', 'RY', "If a Rival's pet throws a color at a pet on your Palette: scrap that color, then wipe out that Rival's pet.", 13],
	'Endless Watch': ['constant', null, 'Your Rivals play with their hands revealed.', 13],
	'Lightning Blast': ['quick', 'OG', "Draw 1 card. If it's a warm color, you can throw it, then draw 1 card.", 11],
	'Fire Light': ['quick', 'YB', 'Each Rival reveals their hand. Scrap all their cool colors.', 11],
	'Chill': ['quick', 'PW', 'Other pets have no powers until your next turn.', 12], 'Dark Flash': ['quick', 'RK', 'Transform Fuzzybear into Dark Fuzzybear!', 12],
	'Death Stare': ['ifthen', null, "At the end of your turn, if Dark Fuzzybear didn't move this turn: wipe out 1 pet.", 12],
	'Creepy Tea Fireworks': ['quick', 'RB', "Each Rival draws 1 card and reveals it. They can't paint with that color for the rest of the game.", 12],
	'Joy to the World': ['constant', 'YW', "Pets can't be wiped out.", 10], "It's Getting Dark": ['quick', 'RP', 'Transform Good Morning into Bad Evening!', 10],
	'Bad Vibes': ['constant', 'RP', "Pets can't be healed.", 10],
	'Midnight Mischief': ['ifthen', null, "If Bad Evening splats a Rival's pet: that pet can only throw colors at its teammates for the rest of the game.", 10],
	'Lightning': ['quick', 'YK', 'Wipe out 1 pet, then scrap all the colors from pets next to it. Scrap all the colors from Macey.', 12],
	'Fake-Out': ['ifthen', null, 'If Macey is painted and gets wiped out: scrap 1 color from Macey, and she is not wiped out.', 12],
	'Small but Mighty': ['ifthen', null, "If a Rival's pet moves Mimifly off the canvas: that pet is wiped out.", 12],
	'Camouflage': ['quick', 'OG', 'Choose 1 pet on the Canvas. Search your deck for 2 colors that match that pet and paint Mimifly with them.', 12],
	'Poison Bite': ['quick', 'GP', 'Take 1 color from a painted pet.', 11], 'Glow': ['quick', 'YB', "Look at each Rival's hand, then transform Mush-Kit!", 11],
	'Poison Claw': ['quick', 'PK', 'Take 1 color from 3 painted pets, then wipe out those pets.', 11], 'Healing': ['quick', 'BW', 'Heal all of your wiped-out pets.', 11],
	'Shrink and Hide': ['quick', 'YG', "Mushy can't be wiped out until your next turn. Put Mushy's colors back in your hand.", 10],
	'Heat Up': ['quick', 'OY', 'Transform Mushy into Fireball Mushy!', 10],
	'Fireballs': ['quick', 'RO', 'Take 2 colors from your scrap pile and throw them at other pets.', 10],
	'Sticky Caramel': ['constant', 'OY', "Your pets can't be moved off the Canvas (unless they are wiped out).", 10],
	'Crystal Chaos': ['quick', 'OW', 'Heal 1 wiped-out Pet. If you do, wipe out 1 Pet. Then, scrap 1 color from Otis.', 12],
	'Erase': ['quick', 'RW', 'Shuffle your scrap pile back into your deck, then transform Otis!', 12],
	'Void Claws': ['ifthen', null, "If a Rival's pet splats Skratch: that pet is wiped out.", 12], 'War-Forged Heart': ['ifthen', null, 'If a pet is wiped out: draw 2 cards.', 12],
	'Planet Watcher': ['ifthen', 'GB', 'If a pet moves to or from the Canvas: draw 1 card.', 13],
	'Stellar Caster': ['quick', 'YK', 'Shuffle your scrap pile into your deck, then transform Pom-Pow into Lighter!', 13],
	'Lightning Strike (Lighter)': ['quick', 'YW', 'Move all pets off of the Canvas.', 13],
	'Cosmic Spell': ['quick', 'YB', 'Search your deck for a red, yellow, and blue card. Reveal them, then put them in your hand.', 13],
	'Fire Hop': ['quick', 'RR', 'Move Raiyofo to the Canvas, then scrap 1 color from your hand.', 11],
	'Lava Flow': ['ifthen', null, 'If Raiyofo is the only pet on the Canvas: scrap any color thrown at Raiyofo.', 11],
	'Paint Splash': ['quick', 'OG', "Paint 1 pet. If you painted a Rival's pet, draw 1 card.", 13], 'Splash-Eye': ['quick', 'BK', 'Transform Roller into Roller VStar!', 13],
	'Fire Breath': ['quick', 'RK', "Scrap 1 Rival's whole hand.", 13], 'Lava Paint': ['ifthen', null, 'If a pet gets painted with red: that pet is wiped out.', 13],
	'Super Blast': ['quick', 'RK', "Scrap 2 cards from each player's deck.", 10],
	'Mind Blown': ['quick', 'BB', 'Take all the colors from your scrap pile and paint Screblbebl with them.', 10],
	'Steal': ['quick', 'RP', 'Take 1 warm color from each painted pet.', 11], 'Kaboom!': ['quick', 'KK', "Wipe out all the pets on 1 Rival's palette.", 11],
	'Spike Wave': ['quick', 'RR', 'Scrap 1 color from up to 3 different pets.', 11],
	'Lava Explosion': ['quick', 'OO', "Take 1 card from each player's scrap pile and throw them.", 11],
	'Blox Fruits Rolex': ['ifthen', null, "If The Scammer is wiped out: swap him with a Rival's Extra Pet. (If no Rivals have any Extra Pets, this power does nothing.)", 13],
	'Sound Beam': ['quick', 'YW', "Until your next turn, the next power a Rival's pet tries to use does not work.", 10],
	'Full Potential': ['quick', 'YY', 'Draw 1 card, then transform Umber into Omni!', 10],
	'Dimension Clash': ['constant', 'YW', "Pets on the Palette can only throw colors at pets on other players' Palettes.", 10],
	'Destruction': ['quick', 'WK', 'Wipe out every pet on the Canvas.', 10],
	'Frost Breath': ['quick', 'BW', 'Choose 1 Rival. Their pets have no powers until your next turn.', 10],
	'Max Blizzard': ['quick', 'WW', "Rival pets can't move to the Canvas until your next turn.", 10],
	// (the maker's third printing, uploaded 2026-12-20: 11 Pets, read from the card images. The 4th item is a placeholder rev
	// until each power is built (THIRD_REV): a Pet is not dealt before then (NOT_BUILT). The card prints "CHOCLATE KICK"; the
	// owner, 2026-12-20: show it as "Chocolate Kick".)
	'Secret Hatch': ['quick', 'OW', 'Move 1 card from your hand to the bottom of your deck.', 17],
	'Blueberry Flavor': ['quick', 'BW', "Reveal the bottom card of your deck. If it's a blue card, wipe out all pets on the Canvas.", 17],
	'Ice Power': ['quick', 'BW', 'Choose a Rival. Their pets have no powers until your next turn.', 15],
	'Egg Shell': ['ifthen', 'YW', "If Chicky is on the Palette: it can't be wiped out.", 15],
	'Thunk': ['quick', 'YW', 'Hide Cocororo under another pet.', 16],
	'Moonlight': ['ifthen', null, 'If Cocororo is revealed: transform Cocororo!', 16],
	'Stone Guardian': ['constant', 'OO', "Your other pets can't be splatted.", 16],
	'Daylight': ['ifthen', null, 'If Cocororo is wiped out: transform Cocororo instead!', 16],
	'Chocolate Chip Blaster': ['quick', 'OY', 'Cookie Man throws 1 color at any pet.', 16],
	'Chocolate Kick': ['quick', 'BP', 'Move 1 pet off the Canvas and take all of its colors.', 16],
	'Gentle Glide': ['quick', 'OY', 'Move a color from 1 pet to another pet.', 16],
	'Zap!': ['quick', 'YK', "Scrap 1 card from a Rival's hand, then transform Fluffy into Lighty!", 16],
	'Lightning (Lighty)': ['ifthen', 'YK', "If a Rival's pet targets a pet on your Palette: wipe out that Rival's pet.", 16],
	'Super Boosters': ['quick', 'OG', 'Move 1 of your pets to the Canvas, if possible.', 17],
	'Explore': ['ifthen', 'GB', 'If Frogonot moves: search your deck for 1 card and put it in your hand. Then, shuffle your deck.', 17],
	'Hide': ['quick', 'BW', 'Hide Fuki under a pet.', 15],
	'Secret Dance': ['ifthen', null, 'If Fuki becomes the only pet on the Canvas: draw 5 cards, then paint Fuki 2 times.', 15],
	'Shrink the Lava!': ['constant', 'OP', "Choose 3 spots on the Canvas. Pets can't move to those spots.", 17],
	'Fast Mode': ['constant', 'GB', 'Players draw 2 cards instead of 1 at the start of their turn.', 17],
	'Force Field': ['constant', null, "Pets on your Palette can't be splatted by any color, except red.", 17],
	'Withdraw': ['quick', 'GW', "Pebble can't be splatted, painted, moved, or wiped out until your next turn.", 17],
	'Cloud Walk': ['quick', 'BB', 'Search your deck for a cool color and paint 1 of your pets with it. Then, shuffle your deck.', 15],
	'Little Footprints': ['ifthen', null, "If Perica moves to a spot on the Canvas: other pets can't move to that spot for the rest of the game.", 15],
};
/** A CARDS name -> the name the card prints ("Lightning Strike (Lighter)" -> "Lightning Strike"). */
export const shownName = (n) => n.replace(/ \([^)]*\)$/, '');

/** A printed power by its name, however the sheet cases it -> [the card's name for it, its entry] or [name, undefined]. */
export const cardOf = (name) => { const k = Object.keys(CARDS).find((x) => x.toLowerCase() === String(name).toLowerCase()); return k ? [k, CARDS[k]] : [name, undefined]; };
// A printed card whose row the sheet does not have yet: the Pet's powers, and its second side, as the card images read.
export const PRINTED = {
	'Lightning Ball': { powers: ['Super Lightning Strike', 'Thunder Clouds'], blurb: 'Lightning forms in its hands. It can make stormy weather to play around in.',
		alt: { name: 'Rainbow Star', c: ['R', 'B'], powers: ['Make Hearts', 'Rainbow World'], blurb: 'It makes bright colors and sends them flying all around, making people feel happy.' } },
	'Cosmo': { powers: ['Hide Away', 'Found You!'], blurb: 'This scaredy-cat hides from everyone, but if someone finds him, he transforms.',
		alt: { name: 'Baaz', c: ['R', 'B'], powers: ['Throw Hands', 'Car Crash'], blurb: 'This guy is super aggro.' } },
	'Crinkle': { powers: ['Switchmo', 'Painto'], blurb: 'Crinkle is a cute pet, but give it plenty of space or else it gets aggressive.',
		alt: { name: 'Crokle', c: ['R', 'P'], powers: ['Blowboom', 'Topow'], blurb: 'This pet is super powerful. It can fly up to space, then dive down at extreme speeds.' } },
};

// THE SECOND PRINTING (uploaded 2026-12-18): 18 Pets, each as its card prints it (artist, the 2 swatches, powers, the
// flavor text, the second form). THE CARD WINS: a Pet the sheet has too (Fuzzybear, Good Morning, Otis, Roller, Snaboom,
// Raiyofo, Screblbebl, Mushy, Mush-Kit) takes these values and keeps its number; the others are added after the last number.
// The flavor text is as printed, slips and all ("fiersome", "powerul").
export const SET2 = {
	'Crimson Knight': { by: 'Adrian', c: ['R', 'K'], powers: ['None Shall Pass', 'Endless Watch'], blurb: 'This fiersome warrior is sworn to guard the midnight throne for all eternity.' },
	'Firebright': { by: 'Annie', c: ['O', 'Y'], powers: ['Lightning Blast', 'Fire Light'], blurb: 'Firebright is always mad or happy, likes to fly, and sleeps in volcanoes.' },
	'Fuzzybear': { by: 'Aura', c: ['O', 'P'], powers: ['Chill', 'Dark Flash'], blurb: 'Fuzzybear is camping, and it can be very scary...',
		alt: { name: 'Dark Fuzzybear', c: ['R', 'K'], powers: ['Death Stare', 'Creepy Tea Fireworks'], blurb: 'He is very scary.' } },
	'Good Morning': { by: 'Blanca', c: ['Y', 'W'], powers: ['Joy to the World', "It's Getting Dark"], blurb: 'When she rises over the eastern horizon, the birds sing beautiful songs of peace.',
		alt: { name: 'Bad Evening', c: ['R', 'P'], powers: ['Bad Vibes', 'Midnight Mischief'], blurb: 'Just before she dips below the western horizon, she fills the birds with bad vibes.' } },
	'Macey': { by: 'Lineyeis', c: ['O', 'P'], powers: ['Lightning', 'Fake-Out'], blurb: 'Macey is always funny and nice, but when she puts on her hood, she gets serious.' },
	'Mimifly': { by: 'Leo', c: ['O', 'Y'], powers: ['Small but Mighty', 'Camouflage'], blurb: "The patterns on its wings mimic whatever it lands on. It's nice to other flying pets." },
	'Mush-Kit': { by: 'Heejin', c: ['G', 'B'], powers: ['Poison Bite', 'Glow'], blurb: 'Her poison can paralyze you. Be careful in the mushroom forest!',
		alt: { name: 'Mush-Cat', c: ['B', 'K'], powers: ['Poison Claw', 'Healing'], blurb: 'Very sneaky. Better not break a mushroom, or else...' } },
	'Mushy': { by: 'Roa', c: ['G', 'B'], powers: ['Shrink and Hide', 'Heat Up'], blurb: 'A very noisy and playful pet. Mushy loves to swim, read, and eat vegetables.',
		alt: { name: 'Fireball Mushy', c: ['R', 'O'], powers: ['Fireballs', 'Sticky Caramel'], blurb: 'A very noisy and playful pet. Mushy loves to swim, read, and eat vegetables.' } },
	'Otis': { by: 'Lilly', c: ['O', 'K'], powers: ['Crystal Chaos', 'Erase'], blurb: 'A dark mother, a light father... From his safe galaxy, he uses a crystal to end the war.',
		alt: { name: 'Skratch', c: ['R', 'K'], powers: ['Void Claws', 'War-Forged Heart'], blurb: "Welp, that's what happens when the other side takes over." } },
	'Pom-Pow': { by: 'Hannah', c: ['G', 'K'], powers: ['Planet Watcher', 'Stellar Caster'], blurb: 'She was just a panda living in China, until she was called to lead the Stellar Heroes!',
		alt: { name: 'Lighter', c: ['Y', 'K'], powers: ['Lightning Strike (Lighter)', 'Cosmic Spell'], blurb: 'Born from Pom-Pow, this planetary bear can generate a powerul lightning field.' } },
	'Raiyofo': { by: 'Ariam', c: ['R', 'O'], powers: ['Fire Hop', 'Lava Flow'], blurb: 'Raiyofo plays in the lava that pours from volcanoes. Its movements are beautiful.' },
	'Roller': { by: 'Daniel D', c: ['G', 'B'], powers: ['Paint Splash', 'Splash-Eye'], blurb: 'A kind paint roller that goes wherever it wants. Seeing it makes others feel happy.',
		alt: { name: 'Roller VStar', c: ['R', 'K'], powers: ['Fire Breath', 'Lava Paint'], blurb: "It got paint in its eye, and now it's mad! It rolls over anything with lava-hot paint." } },
	'Screblbebl': { by: 'Josephine', c: ['B', 'K'], powers: ['Super Blast', 'Mind Blown'], blurb: 'He is a scribble and he has a crazy dream.' },
	'Snaboom': { by: 'Manolo', c: ['R', 'Y'], powers: ['Steal', 'Kaboom!'], blurb: 'Snaboom zooms around gobbling up infernal demons to save human beings.' },
	'Sword of Ragnorok': { by: 'Maël', c: ['R', 'K'], powers: ['Spike Wave', 'Lava Explosion'], blurb: 'Created by the king of Ragnorok. Lava pours from the handle to burn the unworthy.' },
	'The Scammer': { by: 'Saidullah', c: ['K', 'W'], powers: ['Blox Fruits Rolex'], blurb: "A super annoying guy. He will scam anybody. Don't fall for his tricks!" },
	'Umber': { by: 'Nathan', c: ['R', 'W'], powers: ['Sound Beam', 'Full Potential'], blurb: "As fast as sound. Don't mess with Umber, or else they unlock their full potential...",
		alt: { name: 'Omni', c: ['Y', 'W'], powers: ['Dimension Clash', 'Destruction'], blurb: '"Guess I\'m going all-out after all."' } },
	'White Out': { by: 'Arav', c: ['Y', 'B'], powers: ['Frost Breath', 'Max Blizzard'], blurb: 'It lurks in ice caves and lets out such a cold chill, even looking at it will freeze you!' },
	// THE THIRD PRINTING (uploaded 2026-12-20): 11 Pets the sheet has rows for (they keep their numbers); the card wins
	// (Fluffy's sheet powers, Floating Carrot and Fly Around, are replaced by the card's).
	'Bananacat': { by: 'Sloane', c: ['O', 'Y'], powers: ['Secret Hatch', 'Blueberry Flavor'], blurb: 'Bananacat was born in a sudden factory explosion. But who could have caused it?' },
	'Chicky': { by: 'Emmy', c: ['B', 'W'], powers: ['Ice Power', 'Egg Shell'], blurb: 'When monsters come, chicky fights the monsters!' },
	'Cocororo': { by: 'Mason', c: ['Y', 'G'], powers: ['Thunk', 'Moonlight'], blurb: 'At night, Cocororo turns into a golem. In the morning, it turns back into a rock.',
		alt: { name: 'Cocororo', c: ['O', 'O'], powers: ['Stone Guardian', 'Daylight'], blurb: 'When Cocororo is in its golem form, it protects the forest from danger.' } },
	'Cookie Man': { by: 'Cameron', c: ['Y', 'B'], powers: ['Chocolate Chip Blaster', 'Chocolate Kick'], blurb: 'He can throw people into space and they turn little.' },
	'Fluffy': { by: 'Mira', c: ['R', 'Y'], powers: ['Gentle Glide', 'Zap!'], blurb: 'This peaceful creature just likes to hang around and fly over rolling green hills.',
		alt: { name: 'Lighty', c: ['Y', 'K'], powers: ['Lightning (Lighty)'], blurb: 'Lighty likes to spend time alone, but will unleash powers when attackers appear.' } },
	'Frogonot': { by: 'Oliver', c: ['G', 'P'], powers: ['Super Boosters', 'Explore'], blurb: 'Frogonot likes to fly around in space. It also likes to visit different planets.' },
	'Fuki': { by: 'Ruby', c: ['B', 'W'], powers: ['Hide', 'Secret Dance'], blurb: 'Fuki likes to be alone and dance. If people show up, she tries to hide.' },
	'Lava Survivors': { by: 'Leo', c: ['B', 'P'], powers: ['Shrink the Lava!', 'Fast Mode'], blurb: 'These four friends are all stuck on a rock surrounded by lava. They will survive!' },
	'Pebble': { by: 'Mati', c: ['G', 'B'], powers: ['Force Field', 'Withdraw'], blurb: "Pebble is not aggressive at all. It's very kind and likes to go into the forest." },
	'Perica': { by: 'Lilu', c: ['G', 'B'], powers: ['Cloud Walk', 'Little Footprints'], blurb: 'Perica is a sea turtle that walks on clouds and leaves little footprints.' },
};
// power name -> [type, banner]. type: quick | constant | ifthen. banner: ONE color (read as 2 of it: 'R' is the blend Red), or null (always on).
// (These were guessed before the maker said a banner is a blend; they stand, as 2 of the color, until each card is printed.)
// How they were picked: a Quick power's banner is a color 1 paint away and NOT the Pet's printed color (so it does not go
// off at the start); a power whose text already has its own condition ("If ... :") or that only makes sense at once
// after a transform has no banner; If/Then = the text has "If ...:", Constant = a lasting "can't" / "can", else Quick.
export const ASSUMED = {
	'Healing Sting': ['quick', 'R'], 'Health Care': ['constant', 'B'],
	'Darkness': ['ifthen', null], 'Helping Spores': ['quick', 'P'],
	'Normal Fire': ['quick', 'R'], 'Magic Fire': ['quick', 'P'], 'Magic Force Field': ['quick', null],
	'Healing Powers': ['quick', 'B'], 'Upstander': ['ifthen', 'P'],
	'Sweet Scent': ['ifthen', 'R'], 'Sunny Day': ['constant', 'O'],
	'Love Bomb': ['quick', 'G'], 'Teleportation': ['quick', 'B'], 'Sushi Bomb': ['quick', 'R'], 'Bamboo Sword': ['quick', 'O'],
	'Cloud Walk': ['quick', 'G'], 'Little footprints': ['ifthen', 'B'],
	'Ice Power': ['quick', 'B'], 'Egg Shell': ['ifthen', 'P'],
	'Earth Protector': ['ifthen', 'G'], 'Dino Might': ['quick', 'P'],   // (Mega Dino is orange + green: either spot since rules rev 2)
	'Training Food Wizards': ['quick', 'G'], 'Ultimate Potion': ['quick', 'B'],
	'Hide': ['quick', 'G'], 'Secret Dance': ['ifthen', null],
	'Colorful Light': ['quick', 'R'], 'Sundown': ['quick', 'Y'], 'Shadow Sneak': ['constant', null], 'Dark Star Pattern': ['constant', 'P'],
	'Floating Carrot': ['quick', 'R'], 'Fly Around': ['constant', 'Y'],
	'Electric Force Field': ['ifthen', 'G'], 'Lightning Strike': ['quick', 'Y'], 'Bubble Charge': ['quick', null], 'Lightning Shield': ['ifthen', null],
};

/** A CSV text -> rows of cells (quotes, doubled quotes and newlines inside quotes). */
export function parseCsv(text) {
	const rows = []; let row = [], cell = '', q = false;
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
		if (ch === '"') q = true;
		else if (ch === ',') { row.push(cell); cell = ''; }
		else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
		else cell += ch;
	}
	if (cell || row.length) { row.push(cell); rows.push(row); }
	return rows;
}

const ORDER = 'ROYGBPWK';
export const pairOf = (a, b) => (ORDER.indexOf(a) <= ORDER.indexOf(b) ? a + b : b + a);
// (the maker's chart, Color.Combos: every pair of swatches has a name. Orange, Green and Purple are each TWO blends: the
// chart's red + yellow, and 2 oranges; the cards print both (Seven Sisters' Green is 2 greens, Baaz's Purple is red +
// blue). So those three names alone are not read: the cell must say which.)
const TWO_WAYS = { orange: 'red + yellow', green: 'yellow + blue', purple: 'red + blue' };
export const BLENDS = { red: 'RR', yellow: 'YY', blue: 'BB', white: 'WW', black: 'KK',
	scarlet: 'RO', saffron: 'OY', lime: 'YG', turquoise: 'GB', indigo: 'BP', magenta: 'RP', russet: 'OP', olive: 'OG', slate: 'GP',
	pink: 'RW', peach: 'OW', buttermilk: 'YW', celadon: 'GW', sky: 'BW', lavender: 'PW',
	maroon: 'RK', brown: 'OK', hazel: 'YK', forest: 'GK', midnight: 'BK', eggplant: 'PK', grey: 'WK', gray: 'WK' };
const COLOR_WORD = { r: 'R', red: 'R', o: 'O', orange: 'O', y: 'Y', yellow: 'Y', g: 'G', green: 'G', b: 'B', blue: 'B', p: 'P', purple: 'P', violet: 'P', w: 'W', white: 'W', k: 'K', black: 'K' };
const NO_BANNER = /^(none|no|any|always|no colou?r|any colou?r|-|—)$/i;
/** A banner cell: undefined (says nothing), null (no banner), or a blend ('OY'). A cell it cannot read throws.
 *  "Orange", "Green" and "Purple" alone are not read (each is 2 blends): write "orange + orange" or "red + yellow". */
export function readBanner(cell) {
	const s = String(cell || '').trim();
	if (!s) return undefined;
	if (NO_BANNER.test(s)) return null;
	const low = s.toLowerCase();
	if (TWO_WAYS[low]) throw new Error(`a banner the generator cannot read: "${s}" is 2 blends (say "${low} + ${low}" or "${TWO_WAYS[low]}")`);
	if (BLENDS[low]) return pairOf(BLENDS[low][0], BLENDS[low][1]);
	const two = low.split(/\s*(?:\+|&|\/|,|\band\b)\s*/).filter(Boolean);
	if (two.length === 2 && two.every((w) => COLOR_WORD[w])) return pairOf(COLOR_WORD[two[0]], COLOR_WORD[two[1]]);
	if (/^[roygbpwk]{2}$/.test(low)) return pairOf(low[0].toUpperCase(), low[1].toUpperCase());
	if (COLOR_WORD[low]) return COLOR_WORD[low] + COLOR_WORD[low];
	throw new Error(`a banner the generator cannot read: "${s}" (use a blend's name, 2 colors, or "none")`);
}
/** A type cell: undefined (says nothing), or quick | constant | ifthen. A cell it cannot read throws. */
export function readType(cell) {
	const s = String(cell || '').trim().toLowerCase().replace(/[\s/_-]+/g, '');
	if (!s) return undefined;
	if (s === 'quick') return 'quick';
	if (s === 'constant') return 'constant';
	if (s === 'ifthen' || s === 'if') return 'ifthen';
	throw new Error(`a type the generator cannot read: "${cell}" (use Quick, Constant or If/Then)`);
}

/** Where things are in a tab, from its header: each side's columns, and the banner / type columns if the sheet has them. */
export function layout(header) {
	const H = header.map((x) => String(x || '').trim());
	const names = H.map((x, i) => (/^pet name$/i.test(x) ? i : -1)).filter((i) => i >= 0);
	const sides = names.map((start, s) => {
		const end = s + 1 < names.length ? names[s + 1] : H.length;
		const find = (re) => { for (let i = start; i < end; i++) if (re.test(H[i])) return i; return -1; };
		const col = (re) => find(re);
		return {
			name: start, form: col(/^form$/i), c1: col(/^(?:colou?r|swatch) 1$/i), c2: col(/^(?:colou?r|swatch) 2$/i), desc: col(/^description$/i),
			by: s === 0 ? col(/^creator$/i) : -1,
			// (the maker's mark, in the unnamed column beside the name: "D" = this Pet's card is done)
			done: s === 0 && H[start + 1] === '' ? start + 1 : -1,
			powers: [1, 2].map((k) => ({
				name: col(new RegExp(`^power ${k}$`, 'i')), text: col(new RegExp(`^p(?:ower)? ?${k} effect$`, 'i')),
				banner: col(new RegExp(`^p(?:ower)? ?${k} (?:banner|colou?r|blend)$`, 'i')), type: col(new RegExp(`^p(?:ower)? ?${k} type$`, 'i')),
			})),
		};
	});
	return sides;
}

const clean = (s) => String(s || '').trim().replace(/;t\b/g, "'t").replace(/beause/g, 'because').replace(/’/g, "'");
const keyOf = (name) => { const w = name.replace(/['’]/g, '').match(/[A-Za-z]+/g) || []; return w[0].toLowerCase() + w.slice(1).map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join(''); };
const at = (r, i) => (i >= 0 ? r[i] : '');

/** One form's powers: the sheet's banner and type where it gives them, else ASSUMED (noted in `assumed`). */
function powersOf(r, side, from) {
	const out = [];
	for (const pc of side.powers) {
		const name = clean(at(r, pc.name)), text = clean(at(r, pc.text));
		if (!name) continue;
		const [cardName, card] = cardOf(name);   // (the sheet may spell it "Soak up the Sun")
		if (card) { const p = { key: keyOf(cardName), name: cardName, text: card[2] || text, type: card[0], banner: card[1] }; if (/transform/i.test(p.text)) p.transform = true; if (card[3]) p.since = card[3]; out.push(p); continue; }
		const sheetBanner = readBanner(at(r, pc.banner)), sheetType = readType(at(r, pc.type));
		const guess = ASSUMED[name] && [ASSUMED[name][0], ASSUMED[name][1] && ASSUMED[name][1] + ASSUMED[name][1]];
		if ((sheetBanner === undefined || sheetType === undefined) && !guess) throw new Error(`${from}: the sheet has no banner/type for "${name}" and ASSUMED has none either`);
		const p = { key: keyOf(name), name, text, type: sheetType !== undefined ? sheetType : guess[0], banner: sheetBanner !== undefined ? sheetBanner : guess[1] };
		if (/transform/i.test(text)) p.transform = true;
		const assumed = [...(sheetBanner === undefined ? ['banner'] : []), ...(sheetType === undefined ? ['type'] : [])];
		if (assumed.length) p.assumed = assumed;
		out.push(p);
	}
	return out;
}
// Pets whose printed powers this game does not play yet (their effects are not built): they are dealt without powers,
// as before, until they are. Take a name out of here when its effects are in rules.js and its powers in CARDS.
// A Pet named here is in the data (its card, its powers' text) but NOT THE GAME: no `done`, so not in ROSTER, and it is
// marked `soon`. (Owner, 2026-12-19: each of the second printing's Pets joins the game when its powers are built.)
// (rules rev 10 built White Out, Good Morning / Bad Evening, Mushy / Fireball Mushy, Screblbebl and Umber / Omni)
// (rules rev 13 built Pom-Pow, Roller, Crimson Knight, The Scammer)
// (rules rev 12 built Fuzzybear, Macey, Mimifly, Otis)
// (rules rev 11 built Mush-Kit, Snaboom, Sword of Ragnorok, Raiyofo, Firebright)
export const BUILT_SET2 = ['White Out', 'Good Morning', 'Mushy', 'Screblbebl', 'Umber', 'Mush-Kit', 'Snaboom', 'Sword of Ragnorok', 'Raiyofo', 'Firebright', 'Fuzzybear', 'Macey', 'Mimifly', 'Otis', 'Pom-Pow', 'Roller', 'Crimson Knight', 'The Scammer',
	'Chicky', 'Perica', 'Fuki',   // (the third printing, rules 15: batch 1)
	'Fluffy', 'Cocororo', 'Cookie Man',   // (rules 16: batch 2)
	'Frogonot', 'Bananacat', 'Lava Survivors', 'Pebble'];   // (rules 17: batch 3, the last)
export const NOT_BUILT = Object.keys(SET2).filter((n) => !BUILT_SET2.includes(n));
function petOf(r, L) {
	const [a, b] = L;
	const p = { name: clean(at(r, a.name)), by: clean(at(r, a.by)), form: parseInt(at(r, a.form) || '0', 10) || 0, c: [at(r, a.c1).trim(), at(r, a.c2).trim()] };
	if (String(at(r, a.done)).trim()) p.done = true;   // (any mark: the maker writes "D" done, "C" checked, "i" in progress; all 12 are the game)
	if (SET2[p.name]) return p;   // (its card wins: buildPets fills it in from SET2)
	if (NOT_BUILT.includes(p.name)) return p;   // (not the game yet: no powers dealt)
	const pw = powersOf(r, a, p.name);
	if (pw.length) p.powers = pw;
	// (a Pet whose card is printed but whose row the sheet has not filled in yet: its powers, and its other side, from PRINTED)
	const pr = !pw.length && PRINTED[p.name];
	if (pr) {
		const made = (names) => names.map((n) => { const c = CARDS[n], x = { key: keyOf(n), name: n, text: c[2], type: c[0], banner: c[1] }; if (/transform/i.test(x.text)) x.transform = true; if (c[3]) x.since = c[3]; return x; });
		p.powers = made(pr.powers);
		if (pr.alt) { p.alt = { name: pr.alt.name, c: pr.alt.c.slice(), powers: made(pr.alt.powers), blurb: pr.alt.blurb }; p.alt.since = Math.min(...p.alt.powers.map((x) => x.since)); }
		if (pr.blurb && !p.blurb) p.blurb = pr.blurb;
		return p;
	}
	if (clean(at(r, a.desc))) p.blurb = spelled(clean(at(r, a.desc)));
	if (b && clean(at(r, b.name))) {
		const alt = { name: clean(at(r, b.name)), c: [at(r, b.c1).trim(), at(r, b.c2).trim()], powers: powersOf(r, b, clean(at(r, b.name))) };
		if (clean(at(r, b.desc))) alt.blurb = spelled(clean(at(r, b.desc)));
		if (alt.powers.length && alt.powers.every((x) => x.since)) alt.since = Math.min(...alt.powers.map((x) => x.since));   // (a second form that came with its powers)
		p.alt = alt;
	}
	return p;
}

/**
 * The two tabs (rows, header first) -> { pets, notes }.
 * `was`: the Pets as last shipped ([{ n, name, … }]). A PET KEEPS ITS NUMBER FOR EVER (teams, replays and saves hold
 * 'p' + n): one already known keeps the number it had, wherever its row now is; a new one takes the next free number; one
 * the sheet no longer has stays as it was (noted), till the owner says to drop it. Without `was`: numbered in sheet order.
 */
// set2: the second printing (SET2); a test of the sheet's own rows passes {}.
export function buildPets(starterRows, gen3Rows, was = null, set2 = SET2) {
	const LS = layout(starterRows[0]), L3 = layout(gen3Rows[0]);
	const starters = starterRows.slice(1).filter((r) => clean(at(r, LS[0].name))).map((r) => petOf(r, LS));
	const gen3 = gen3Rows.slice(1).filter((r) => clean(at(r, L3[0].name)) && clean(at(r, L3[0].powers[0].name))).map((r) => petOf(r, L3));
	const byName = new Map(starters.map((p) => [p.name, p])), notes = [];
	for (const g of gen3) {
		const s = byName.get(g.name);
		if (!s) { starters.push(g); continue; }
		// (the Starter keeps its number and printed colors; it gains the powers, its second form and its blurb)
		if (s.c.join() !== g.c.join() || s.by !== g.by) notes.push(`${g.name}: Gen 3 says ${g.by} ${g.c.join('+')}, Starters ${s.by} ${s.c.join('+')}; kept the Starter's`);
		s.powers = g.powers;
		if (g.alt) s.alt = g.alt;
		if (g.blurb) s.blurb = g.blurb;
	}
	// (a name the sheet has twice — Snaboom, 2026-12-18: an old unmarked row and a new marked one — is one Pet: the marked row)
	for (let i = starters.length - 1; i >= 0; i--) {
		const j = starters.findIndex((q) => q.name === starters[i].name);
		if (j === i) continue;
		const [keep, drop] = starters[i].done && !starters[j].done ? [i, j] : [j, i];
		notes.push(`${starters[i].name}: on the sheet twice; kept the ${starters[keep].done ? 'marked ' : 'first '}row`);
		starters.splice(drop, 1); if (drop < i) i--;
	}
	// (the second printing: the card's values win; a Pet the sheet lacks is added at the end)
	for (const [name, s] of Object.entries(set2)) {
		const made = (names) => names.map((n) => { const c = CARDS[n], x = { key: keyOf(n), name: shownName(n), text: c[2], type: c[0], banner: c[1] }; if (/transform/i.test(x.text)) x.transform = true; if (c[3]) x.since = c[3]; return x; });
		const p = { name, by: s.by, form: s.alt ? 1 : 0, c: s.c.slice(), powers: made(s.powers), blurb: s.blurb };
		if (s.alt) { p.alt = { name: s.alt.name, c: s.alt.c.slice(), powers: made(s.alt.powers), blurb: s.alt.blurb }; p.alt.since = Math.min(...p.alt.powers.map((x) => x.since)); }
		const k = starters.findIndex((q) => q.name === name);
		if (k >= 0) starters[k] = p; else starters.push(p);
	}
	// (not yet the game: out of ROSTER till its powers are built)
	for (const p of starters) if (NOT_BUILT.includes(p.name) && (set2[p.name] || !SET2[p.name])) { delete p.done; p.soon = true; } else if (set2[p.name]) p.done = true;
	for (const p of starters) for (const c of [...p.c, ...(p.alt ? p.alt.c : [])]) if (!/^[ROYGBPWK]$/.test(c)) throw new Error(`${p.name}: a bad color ${JSON.stringify(c)}`);
	if (!was) return { pets: starters.map((p, i) => ({ n: i + 1, ...p })), notes };
	const old = new Map(was.map((p) => [p.name, p])); let next = Math.max(0, ...was.map((p) => p.n)) + 1;
	const pets = starters.map((p) => ({ n: old.has(p.name) ? old.get(p.name).n : next++, ...p }));
	for (const p of pets) if (!old.has(p.name)) notes.push(`${p.name}: new, number ${p.n}`);
	for (const o of was) if (!pets.some((p) => p.name === o.name)) { const { id, ...keep } = o; pets.push(JSON.parse(JSON.stringify(keep))); notes.push(`${o.name} (number ${o.n}): not on the sheet any more; kept as it was`); }
	return { pets: pets.sort((a, b) => a.n - b.n), notes };
}

// (the same text the Python generator wrote: ", " and ": " between items, so a regeneration diffs only what changed)
const pyJson = (v) => (Array.isArray(v) ? '[' + v.map(pyJson).join(', ') + ']'
	: v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + pyJson(x)).join(', ') + '}'
	: JSON.stringify(v));
export function petsJs(pets) {
	const head = `// pets.js — the Rainbow Pets (game by Daniel Espinoza). One row of the owner's sheet each: its number, its name, the
// young artist who made it (\`by\`), and its two printed color symbols. R O Y G B P are the rainbow; W is white, K black.
// \`powers\` are the full game's Pet Powers (played with the Pet Powers option): { key, name, text, type: quick | constant |
// ifthen, banner: the BLEND that turns it on, its 2 swatches ('OY'; null: always on), transform?, assumed? }. \`alt\` is a
// 2-sided Pet's other form. A power's banner and type are the printed card's where there is one, else the sheet's; where
// neither says, they are ASSUMED and \`assumed\` says which (['banner', 'type']). (pets_rev2.js: the Pets as they were.) GENERATED by tools/rainbowpets_gen_pets.mjs from the sheet (Starters + Gen 3 tabs); never
// edit a row by hand.
`;
	return head + 'export const PETS = Object.freeze([\n' + pets.map((p) => '\t' + pyJson(p) + ',').join('\n')
		+ "\n].map((p) => Object.freeze({ ...p, id: 'p' + p.n })));\nexport const petById = (id) => PETS.find((p) => p.id === id) || null;\n"
		// (`done`: the maker's mark on the sheet, this Pet's card is finished. ROSTER, the Pets with it, is THE GAME: the owner
		// with the maker, 2026-12-08, "lets just do 12"; the Pets with no finished card, and their assumed powers, are off.)
		+ "// THE GAME'S PETS: the ones whose card is done. The picker, the computers and the server deal only from these; PETS keeps\n// every Pet under its number, for the matches recorded with them.\nexport const ROSTER = Object.freeze(PETS.filter((p) => p.done));\n";
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
	const tab = async (gid) => { const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/export?format=csv&gid=${gid}`); if (!r.ok) throw new Error('the sheet: ' + r.status); return parseCsv(await r.text()); };
	const [st, g3] = [await tab(TABS.starters), await tab(TABS.gen3)];
	const { PETS_REV2 } = await import('../rainbowpets/js/pets_rev2.js');   // (the numbers every Pet has had since it shipped)
	const { pets, notes } = buildPets(st, g3, PETS_REV2);
	if (pets.filter((p) => p.done).length < 6) throw new Error('the sheet marks fewer than 6 Pets (a letter beside the name): not enough for one team');
	const text = petsJs(pets), old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
	const all = pets.flatMap((p) => [...(p.powers || []), ...((p.alt && p.alt.powers) || [])]);
	const fromSheet = all.filter((x) => !x.assumed).length, partly = all.filter((x) => x.assumed && x.assumed.length === 1).length;
	for (const t of spelledUsed) console.log('note: spelling put right in a description: ' + t);
	console.log(`${pets.length} pets; ${pets.filter((p) => p.powers).length} with powers; ${all.length} powers: ${fromSheet} banner + type from the sheet, ${partly} one of them, ${all.length - fromSheet - partly} assumed`);
	for (const n of notes) console.log('note: ' + n);
	if (process.argv.includes('--check')) console.log(text === old ? 'pets.js is up to date' : 'pets.js would change');
	else if (text !== old) { fs.writeFileSync(OUT, text); console.log('wrote ' + path.relative(ROOT, OUT)); }
	else console.log('pets.js is up to date');
}
