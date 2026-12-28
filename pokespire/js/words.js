// pokespire/js/words.js — WHAT THE GAME'S WORDS MEAN (Plans/POKESPIRE_POLISH2_PLAN.md, stage 1; owner, 2026-12-17:
// "make a plan to do all of these": "Explain the game's own words").
// A status on a Pokemon was shown as a word and a number and nothing said what it did. This is the one table the page
// reads: for every status the fight engine knows (combat.js CONDS), its name as shown, what it does in plain words
// (taken from what the engine DOES with it, not from its name), and whether it is good for the one that has it.
// And for every keyword a card's words can use, the same.
// Pure: no page, no randomness. The page is main.js (the chips, the "What is this?" button, a first-time note).

/** A status: [name as shown, what it does, good for its holder (true / false / null: it depends)]. */
const S = {
	// ---- the six great statuses
	burn: ['Burn', 'Its attacks deal 25% less damage. At the end of its turn it loses this much HP; then the number goes down by 1.', false],
	poison: ['Poison', 'At the end of its turn it loses this much HP; then the number goes down by 1.', false],
	toxic: ['Toxic', 'At the end of its turn it loses this much HP; then the number goes UP by 1. Only a cure ends it.', false],
	paralysis: ['Paralysis', 'An enemy deals half damage. A Pokémon of yours draws 1 card fewer each turn. The number is the turns left.', false],
	sleep: ['Sleep', 'A Pokémon of yours can\'t play Attacks; an enemy does nothing. A hit of 10 or more wakes it. The number is the turns left.', false],
	freeze: ['Freeze', 'A Pokémon of yours can\'t play Attacks this turn; an enemy skips its next card. A Fire attack thaws it.', false],
	// ---- the three debuffs, and the two stats
	weak: ['Weak', 'Deals 25% less damage with attacks. The number is the turns left.', false],
	vulnerable: ['Vulnerable', 'Takes 50% more damage from attacks. The number is the turns left.', false],
	frail: ['Frail', 'Gains 25% less Block. The number is the turns left.', false],
	strength: ['Strength', 'Each hit of its attacks deals this much more damage (less, if the number is below 0).', true],
	dexterity: ['Dexterity', 'Each time a card gives it Block, it gets this much more (less, if the number is below 0).', true],
	// ---- that last some turns
	confusion: ['Confusion', 'A Pokémon of yours: each card it draws costs 0 to 3, at random. An enemy: its next Attack fails and hurts itself. The number is the turns left.', false],
	taunt: ['Taunt', 'Can\'t play Skills. The number is the turns left.', false],
	disable: ['Disable', 'Can\'t play the card it played last when this began. The number is the turns left.', false],
	encore: ['Encore', 'Can only play the card it played last when this began. The number is the turns left.', false],
	embargo: ['Embargo', 'Its held item does nothing. The number is the turns left.', false],
	healblock: ['Heal Block', 'Can\'t be healed and can\'t play healing cards. The number is the turns left.', false],
	safeguard: ['Safeguard', 'Enemies can\'t give it Burn, Poison, Toxic, Paralysis, Sleep or Freeze. The number is the turns left.', true],
	mist: ['Mist', 'Enemies can\'t give it Weak, Vulnerable or Frail. The number is the turns left.', true],
	luckychant: ['Lucky Chant', 'An attacker\'s Focus does nothing against it. The number is the turns left.', true],
	lifted: ['Lifted', 'Ground attacks don\'t affect it. The number is the turns left.', true],
	haste: ['Haste', 'Draws 1 more card at the start of its turn. The number is the turns left.', true],
	infatuated: ['Infatuated', 'Deals half damage. The number is the turns left.', false],
	torment: ['Torment', 'Can\'t play the same card twice in a row. The number is the turns left.', false],
	intangible: ['Intangible', 'Any hit or loss of HP greater than 1 is 1. The number is the turns left.', true],
	tracked: ['Tracked', 'Charges hit it for half as much again. The number is the turns left.', false],
	noBlockGain: ['No Block', 'Gets no Block from cards. The number is the turns left.', false],
	exposed: ['Exposed', 'Weak and Vulnerable are twice as strong on it: 50% less damage dealt, double damage taken. The number is the turns left.', false],
	// ---- that last the round
	flinch: ['Flinch', 'An enemy with it does nothing this turn.', false],
	wideguard: ['Wide Guard', 'An attack on its whole side passes it by. Until its next turn.', true],
	quickguard: ['Quick Guard', 'A 0-cost priority attack deals it nothing. Until its next turn.', true],
	snatch: ['Snatch', 'The next Strength or Dexterity an enemy gives itself goes to this Pokémon instead. Until its next turn.', true],
	magiccoat: ['Magic Coat', 'The next harmful status an enemy gives it goes back to that enemy. Until its next turn.', true],
	powder: ['Powder', 'If it plays a Fire attack, the attack fails and it loses a quarter of its max HP. This round.', false],
	electrified: ['Electrified', 'All its attacks are Electric this round.', null],
	quashed: ['Quashed', 'An enemy with it acts after the other enemies this round.', false],
	spotlight: ['Spotlight', 'The enemies\' cards that pick one target are aimed at it. Until its next turn.', null],
	destinybond: ['Destiny Bond', 'If an enemy makes it faint, that enemy faints too. Until its next turn.', true],
	grudge: ['Grudge', 'If an enemy\'s card makes it faint, that card is Exhausted from its user\'s deck. Until its next turn.', true],
	thorns: ['Thorns', 'Whoever plays an Attack at it takes this much damage. Until its next turn.', true],
	choke: ['Choke', 'Loses this much HP whenever an enemy of it plays a card. This round.', false],
	// ---- charges, stances and their counters
	surge: ['Surge', 'Its charges are this much stronger: in what they do each turn, and when they burst.', true],
	surgeTemp: ['Surge (this turn)', 'This much of its Surge is gone at the end of its turn.', null],
	mantra: ['Mantra', 'At 10 it enters its Peak: 3 energy, and triple damage until its next turn.', true],
	nextRage: ['Rage next', 'At the start of its next turn it enters Rage: it deals double damage and takes double damage.', null],
	// ---- what is set up for later
	nextBlock: ['Block next turn', 'At the start of its next turn it gains this much Block.', true],
	nextEnergy: ['Energy next turn', 'At the start of its next turn it gains this much more energy.', true],
	nextDoll: ['Stitch next turn', 'At the start of its next turn its Doll gains this much HP.', true],
	doubleNext: ['Double next turn', 'Next turn its Attacks deal double damage.', true],
	doubleDmg: ['Double damage', 'Its Attacks deal double damage this turn.', true],
	blur: ['Blur', 'Its Block is kept at the start of its next turn. The number is the turns left.', true],
	collect: ['Collect', 'At the start of each of your turns an upgraded Elixir comes to its hand. The number is the turns left.', true],
	rod: ['Lightning Rod', 'At the start of each of its turns it Channels an Electric charge. The number is the turns left.', true],
	bide: ['Bide', 'At the start of its next turn it deals double the attack damage it took to the last enemy that hit it.', true],
	drowsy: ['Drowsy', 'When the number runs out it falls Asleep for 2 turns.', false],
	doom: ['Spent', 'At the start of its next turn it faints: the price of its Peak.', false],
	perish: ['Perish', 'Counts down each turn. At 0 it faints (an elite or a boss loses 12 HP instead).', false],
	// ---- its next cards
	doubleAttack: ['Attack twice', 'Its next Attack happens twice. The number is how many.', true],
	doubleSkill: ['Skill twice', 'Its next Skill happens twice. The number is how many.', true],
	doublePower: ['Power twice', 'Its next Power happens twice. The number is how many.', true],
	doubleAny: ['Card twice', 'The next card it plays happens twice.', true],
	freeAttack: ['Free Attack', 'Its next Attack costs 0. The number is how many.', true],
	freeSkill: ['Free Skill', 'Its next Skill this turn costs 0. The number is how many.', true],
	freePower: ['Free Power', 'Its next Power this turn costs 0. The number is how many.', true],
	freeFading: ['Free Ethereal', 'Its next Ethereal card costs 0. The number is how many.', true],
	discount: ['Discount', 'Its next card costs this much less.', true],
	costUp: ['Costs more', 'Its cards cost this much more this turn.', false],
	vigor: ['Vigor', 'Its next Attack deals this much more damage on each hit.', true],
	empower: ['Empower', 'Its attacks deal 50% more damage this turn. The number is how many Attacks.', true],
	empowered: ['Empowered', 'Its attacks of one type deal 50% more damage.', true],
	focus: ['Focus', 'Its attacks deal 50% more damage. The number is how many Attacks.', true],
	lockon: ['Lock-On', 'Its next Attack ignores Block.', true],
	charged: ['Charged', 'Its Electric attacks deal double damage until it has played one.', true],
	rebound: ['Rebound', 'The next card it plays this turn goes on top of its deck.', true],
	noDraw: ['No draw', 'It can\'t draw more cards this turn.', false],
	done: ['Turn over', 'It can\'t play more cards this turn.', false],
	// ---- that stand for something this turn
	flex: ['Strength (this turn)', 'This much of its Strength is gone at the end of its turn.', null],
	dexTemp: ['Dexterity (this turn)', 'This much of its Dexterity is gone at the end of its turn.', null],
	regain: ['Strength returns', 'At the end of its turn it gets this much Strength back.', true],
	rageBlock: ['Rage Block', 'This turn, each Attack it plays gives it this much Block.', true],
	monologue: ['Rousing', 'This turn, each card it plays gives it this much Strength; gone at the end of the turn.', true],
	concoct: ['Concoct', 'This turn, each enemy its Attacks get through to gets this much Poison.', true],
	corrode: ['Corrode', 'This turn, each card it draws gives every enemy this much Poison.', true],
	meld: ['Meld', 'All Block it gains this turn is doubled.', true],
	wave: ['Wave', 'This turn, each time it gains Block every enemy gets this much Weak.', true],
	iceShare: ['Shared ice', 'This turn, the Block of its Ice charges goes to its team-mates too.', true],
	mimic: ['Mimic', 'A team-mate also plays, and keeps, the next Powers it plays. The number is how many.', true],
	omen: ['Shadow Realm', 'This turn, the Attack damage of its team-mates (its own, if it stands alone) is applied as Hex too.', true],
	// ---- Block and keeping alive
	plated: ['Plating', 'At the end of its turn it gains this much Block. An Attack that gets through wears 1 off.', true],
	plating: ['Plating (lasting)', 'At the end of each of its turns it gains this much Block.', true],
	buffer: ['Buffer', 'The next time it would lose HP, it loses none. The number is how many times.', true],
	endure: ['Endure', 'The next blow that would make it faint leaves it at 1 HP. The number is how many times.', true],
	ward: ['Ward', 'The next harmful status an enemy gives it is turned away. The number is how many.', true],
	colossus: ['Shell', 'Takes half damage from Vulnerable enemies. Until its next turn.', true],
	reflect: ['Mirror', 'An Attack its Block stops deals that much damage to its user. Until its next turn.', true],
	regen: ['Regen', 'At the end of its turn it heals this much HP; then the number goes down by 1.', true],
	substitute: ['Substitute', 'A stand-in with this much HP takes the enemies\' hits before it does.', true],
	gulp: ['Gulp', 'The next enemy whose attack gets through to it loses 6 HP and gets 1 Vulnerable.', true],
	stockpile: ['Stockpile', 'Stored up, to 3, for Spit Up (8 damage for each) or Swallow (a heal).', true],
	imprison: ['Imprison', 'Enemies can\'t play a card that this Pokémon also has.', true],
	// ---- the second Spire set
	doll: ['Doll', 'Its Doll\'s HP. An enemy Attack that gets past Block hits the Doll first. "Stitch" gives the Doll HP; cards that say "your Doll deals" need it.', true],
	hex: ['Hex', 'At the end of its turn, if its HP is no more than its Hex, it faints. Hex does not go down.', false],
	gambit: ['Gambit', 'For the rest of the combat, an enemy Attack that takes any HP from it makes it faint.', false],
	hounded: ['Hounded', 'This turn, each time your Doll hits it, the Doll gains this much HP.', false],
	snare: ['Snared', 'Each one doubles the damage a Shadow Snare deals to it.', false],
	haunted: ['Haunted', 'This turn, each card you play gives it this much Hex.', false],
	conquered: ['Conquered', 'The Sacred Blade deals double damage to it this turn.', false],
	flanked: ['Flanked', 'Takes double damage from the Attacks of your other Pokémon this turn.', false],
	handmark: ['Marked', 'Whoever plays an Attack at it gains this much Block.', false],
	// ---- other marks
	mark: ['Mark', 'When a card sets the Marks off, it loses this much HP.', false],
	corpse: ['Volatile', 'When it faints, it deals its max HP as damage to every other Pokémon on its side.', false],
	bound: ['Bound', 'At the end of its turn it loses 3 HP. Your Pokémon can\'t escape while one is Bound. The number is the turns left.', false],
	seeded: ['Seeded', 'At the end of its turn it loses 3 HP and an enemy of it heals as much. The number is the turns left.', false],
	trapped: ['Trapped', 'Your Pokémon can\'t escape the fight.', false],
	identified: ['Identified', 'It has lost its type immunities.', false],
	nightmare: ['Nightmare', 'While Asleep it loses this much HP at the end of its turn.', false],
	scryDue: ['Foresight', 'When its next hand is drawn, you look at the top 3 cards of its deck and may discard any.', true],
};
/** The statuses the engine uses as words in its own workings, never shown on a Pokemon. */
export const NOT_SHOWN = new Set(['same', 'random', 'status', 'any']);
const auto = (k) => String(k).replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
/** What a status is: { key, name, text, good }. A status this table does not know gets a name made from its key and no text. */
export function statusWord(key) {
	const k = String(key), base = k.split(':')[0], w = S[k] || S[base];   // ("empowered:Fire" is Empowered, of Fire)
	if (!w && F[k]) return fieldWord(k);   // (a screen stands on a side, and is shown on each Pokemon it covers)
	if (!w) return { key: k, name: auto(k), text: '', good: null };
	return { key: k, name: w[0] + (k !== base ? ' (' + k.slice(base.length + 1) + ')' : ''), text: w[1], good: w[2] };
}
export const STATUS_KEYS = Object.keys(S);

/** WHAT LIES ON THE FIELD (a tester, 2026-12-28, of Reflect: "It doesn't have an explanation... maybe it doesn't do anything?"): screens, weather,
 *  terrain, hazards and rooms, by the engine's own keys. [name, what it does (from what combat.js DOES with it), good for its side, the
 *  pattern that finds it on a card]. A room has no pattern: a card that makes one says what it does. */
const F = {
	'screen-reflect': ['Reflect', 'Physical attacks deal this side 25% less damage. With Light Screen up too, every attack deals it 40% less. The number is the turns left.', true, /\bReflect\b/],
	'screen-light': ['Light Screen', 'Special attacks deal this side 25% less damage. With Reflect up too, every attack deals it 40% less. The number is the turns left.', true, /\bLight Screen\b/],
	'screen-both': ['Aurora Veil', 'Every attack deals this side 40% less damage. The number is the turns left.', true, /\bAurora Veil\b/],
	rain: ['Rain', 'Water attacks deal 50% more damage and Fire attacks 50% less, for both sides.', null, /\bRain\b/],
	sun: ['Sun', 'Fire attacks deal 50% more damage and Water attacks 50% less, for both sides.', null, /\bSun\b/],
	hail: ['Snow', 'At the end of its turn, each Pokémon that is not an Ice type loses 2 HP. (Also called Hail.)', null, /\bSnow\b|\bHail\b/],
	sand: ['Sandstorm', 'At the end of its turn, each Pokémon that is not a Rock, Ground or Steel type loses 2 HP.', null, /\bSandstorm\b|\b[Ss]et Sand\b/],
	electric: ['Electric Terrain', 'Electric attacks deal 30% more damage, and nobody can fall Asleep.', null, /\bElectric Terrain\b/],
	grassy: ['Grassy Terrain', 'Grass attacks deal 30% more damage, and each Pokémon heals 1 HP at the end of its turn.', null, /\bGrassy Terrain\b/],
	misty: ['Misty Terrain', 'Dragon attacks deal half damage, and nobody can get Burn, Poison, Toxic, Paralysis, Sleep or Freeze.', null, /\bMisty Terrain\b/],
	psychic: ['Psychic Terrain', 'Psychic attacks deal 30% more damage, and priority attacks that cost 0 can\'t be used on anyone.', null, /\bPsychic Terrain\b/],
	toxicspikes: ['Toxic Spikes', 'Each Pokémon on that side gets 3 Poison as it is laid; a second layer gives 1 Toxic instead. Flying types are safe.', false, /\bToxic Spikes\b/],
	spikes: ['Spikes', 'Each Pokémon on that side loses 2 HP at the start of its turn: 3 with two layers, 4 with three. Flying types are safe.', false, /\bSpikes\b/],
	stealthrock: ['Stealth Rock', 'Each Pokémon on that side loses 3 HP at the start of its turn: twice that if it is weak to Rock, about half if it resists Rock.', false, /\bStealth Rock\b/],
	stickyweb: ['Sticky Web', 'Each Pokémon on that side gets 2 Frail as it is laid. Flying types are safe.', false, /\bSticky Web\b/],
	gravity: ['Gravity', 'Every attack deals 25% more damage, Ground attacks hit Flying types and nobody stays Lifted.', null, null],
	trickroom: ['Trick Room', 'Your cards that cost 2 or more cost 1 less, and cards that cost 0 cost 1.', null, null],
	magicroom: ['Magic Room', 'Held items do nothing, on both sides.', null, null],
	wonderroom: ['Wonder Room', 'Vulnerable acts as Frail, and Frail acts as Vulnerable.', null, null],
	mudsport: ['Mud Sport', 'Electric attacks deal half damage.', null, null],
	watersport: ['Water Sport', 'Fire attacks deal half damage.', null, null],
	iondeluge: ['Ion Deluge', 'Normal attacks are Electric this turn.', null, null],
	uproar: ['Uproar', 'Nobody can fall Asleep.', null, null],
};
export const FIELD_KEYS = Object.keys(F);
/** What a thing on the field is: { key, name, text, good }. */
export function fieldWord(key) { const w = F[key]; return w ? { key, name: w[0], text: w[1], good: w[2] } : { key: String(key), name: auto(key), text: '', good: null }; }
/** What a card lays on the field, or names, with what each does: [{ name, text }]. ("Toxic Spikes" is not also "Spikes".) */
export function fieldOfCard(card) {
	const c = card || {}, laid = new Set((c.fx || []).map((f) => (f.op === 'screen' ? 'screen-' + f.s : null)));   // (a screen's card says what it does, not its name: its box adds the rest)
	let t = String(c.text || '');
	const out = [];
	for (const k of FIELD_KEYS) { const [name, text, , re] = F[k]; if (!laid.has(k) && !(re && re.test(t))) continue; out.push({ name, text }); if (re) t = t.replace(new RegExp(re.source, 'g'), ' '); }
	return out;
}

/** A keyword in a card's words: [name, the pattern that finds it, what it means]. */
const K = [
	['Block', /\bBlock\b/, 'Stops that much damage. It is gone at the start of your next turn.'],
	['Exhaust', /\bExhaust(ed|s)?\b/, 'An Exhausted card is out of the fight: it goes to the Exhaust pile, not the discard pile.'],
	['Ethereal', /\bEthereal\b/, 'If it is in your hand at the end of the turn, it is Exhausted.'],
	['Retain', /\bRetain(s|ed)?\b|\bkept in (your |the )?hand\b|\bkeep in (your |the )?hand\b/, 'It is not discarded at the end of the turn: it stays in your hand.'],
	['Innate', /\bInnate\b/, 'It starts each combat in your hand.'],
	['Sly', /\bSly\b/, 'If an effect discards it, it is played at once, for nothing.'],
	['Unplayable', /\bUnplayable\b|can't be played/, 'It can\'t be played. It only takes room in your hand.'],
	['X', /\bX\b/, 'It takes all the energy you have; X is how much that was.'],
	['Stitch', /\bStitch(es|ed)?\b|\bDoll\b/, 'Stitch N gives your Doll N HP. An enemy Attack that gets past your Block hits the Doll first. A card that says "your Doll deals" needs the Doll.'],
	['Hex', /\bHex(ed|es)?\b/, 'At the end of its turn, one with no more HP than Hex faints. Hex does not go down.'],
	['Temper', /\bTemper(s|ed)?\b|\bSacred Blade\b/, 'Temper N: your Sacred Blade deals N more for the rest of the combat. If you have none, one comes to your hand. It is kept in hand.'],
	['Shade', /\bShades?\b/, 'A card other cards make: draw 2 cards, Exhaust, for 0.'],
	['Channel', /\bChannel(s|ed)?\b|\bcharges?\b/, 'A charge sits by your Pokémon and acts at the end of each turn; when its place is needed, or when a card says so, it bursts. Electric: damage. Ice: Block. Dark: stores damage. Psychic: energy. Steel: damage to all.'],
	['Burst', /\bBursts?\b/, 'A charge that bursts does its larger effect and is gone.'],
	['Strength', /\bStrength\b/, 'Each hit of your attacks deals that much more.'],
	['Dexterity', /\bDexterity\b/, 'Each card that gives you Block gives that much more.'],
	['Weak', /\bWeak\b/, 'Deals 25% less damage with attacks, for that many turns.'],
	['Vulnerable', /\bVulnerable\b/, 'Takes 50% more damage from attacks, for that many turns.'],
	['Frail', /\bFrail\b/, 'Gains 25% less Block, for that many turns.'],
	['Poison', /\bPoison(ed)?\b/, 'Loses that much HP at the end of its turn; then it goes down by 1.'],
	['Burn', /\bBurn(ed)?\b/, 'Deals 25% less damage and loses that much HP at the end of its turn; then it goes down by 1.'],
	['Plating', /\bPlating\b/, 'That much Block at the end of each turn. An Attack that gets through wears 1 off.'],
	['Intangible', /\bIntangible\b/, 'Any hit or loss of HP greater than 1 is 1.'],
	['Scry', /\bScry\b|look at the top/i, 'Look at the top cards of your deck and discard any you like.'],
	['Stance', /\bCalm\b|\bRage\b|\bPeak\b|\bstance\b/, 'Calm: 2 energy when you leave it. Rage: you deal and take double damage. Peak: 3 energy and triple damage, until your next turn.'],
	['Mantra', /\bMantra\b/, 'At 10 Mantra you enter your Peak.'],
	['Upgrade', /\b[Uu]pgraded?\b/, 'A card has one better form, shown with a "+". It never costs more.'],
	['Goo', /\bGoo\b/, 'A status card: it costs 1 and does nothing but leave (Exhaust).'],
	['Curse', /\bcurse[ds]?\b/i, 'A card that only harms. Most can\'t be played.'],
	['Trainer card', /\bTrainer cards?\b/, 'A card any Pokémon may learn, whatever its type.'],
];
/** The keywords in a card's words (and in what the card IS: Ethereal, Retain... are also its own marks): [{ name, text }], in the table's order. */
export function wordsOfCard(card) {
	const c = card || {}, t = String(c.text || '');
	const flag = { Exhaust: c.exhaust, Ethereal: c.ethereal, Retain: c.retain, Innate: c.innate, Sly: c.sly, Unplayable: c.unplayable, X: c.cost === 'X' };
	return K.filter(([name, re]) => flag[name] || re.test(t)).map(([name, , text]) => ({ name, text }));
}
export const KEYWORD_NAMES = K.map((k) => k[0]);
/** What the boxes beside a card say (a tester, 2026-12-18: "There should be like descriptions of keywords when you hover over the
 *  card"): its keywords (wordsOfCard), then every status its words name that no keyword already explains ("Apply 1 Paralysis",
 *  "gets 2 Regen"), with the status's own words, then what it lays on the field. [{ name, text }]. */
export function tipsOfCard(card) {
	const out = wordsOfCard(card), t = String((card || {}).text || ''), have = new Set(out.map((w) => w.name.toLowerCase()));
	for (const k of STATUS_KEYS) {
		const [name, text] = S[k];
		if (!text || have.has(name.toLowerCase())) continue;
		const re = new RegExp('\\b' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
		if (re.test(t)) { out.push({ name, text }); have.add(name.toLowerCase()); }
	}
	return out.concat(fieldOfCard(card));
}
/** The first-time notes: the words of the second set a player has not met. */
export const NEW_WORDS = ['Stitch', 'Hex', 'Temper', 'Shade', 'Sly'];
