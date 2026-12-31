// bag.js — money + item inventory, persisted in localStorage.
import { safeLoad, safeSave, safeSaveStr } from './safestore.js';
import { ENABLED_STONES, KEY_STONE, MEGA_STONES, MEGA_STONE_PRICE, PRIMAL_ORBS } from './mega.js';
const MONEY_KEY = 'magepunk_money';
const BAG_KEY = 'magepunk_bag_v1';
const STARTING_MONEY = 3000;

export const ITEMS = {
	pokeball:    { name: 'POKe BALL',    price: 200,  kind: 'ball', mult: 1 },
	// handed out (20 at a time) by the Bug-Catching Contest — never sold
	sportball:   { name: 'SPORT BALL',   price: 0,    kind: 'ball', mult: 1.5 },
	// apricorns grow on the Route 37/42 trees (Crystal's colors); KURT in
	// Azalea turns each color into his handmade ball
	redapricorn: { name: 'RED APRICORN', price: 200, kind: 'apricorn', ball: 'levelball' },
	bluapricorn: { name: 'BLU APRICORN', price: 200, kind: 'apricorn', ball: 'lureball' },
	ylwapricorn: { name: 'YLW APRICORN', price: 200, kind: 'apricorn', ball: 'moonball' },
	grnapricorn: { name: 'GRN APRICORN', price: 200, kind: 'apricorn', ball: 'friendball' },
	whtapricorn: { name: 'WHT APRICORN', price: 200, kind: 'apricorn', ball: 'fastball' },
	blkapricorn: { name: 'BLK APRICORN', price: 200, kind: 'apricorn', ball: 'heavyball' },
	pnkapricorn: { name: 'PNK APRICORN', price: 200, kind: 'apricorn', ball: 'loveball' },
	// dug from the Shoal Cave at low tide; four of each make the SHELL BELL
	shoalsalt:   { name: 'SHOAL SALT',   price: 20,  kind: 'sell' },
	shoalshell:  { name: 'SHOAL SHELL',  price: 20,  kind: 'sell' },
	// the glass worker's wares (Route 113), none ever used up: the BLUE one wakes a
	// POKeMON, the YELLOW one ends confusion and the RED one infatuation; the
	// WHITE/BLACK ones are field melodies that lure or hush wild POKeMON for 250
	// steps. (A BLUE FLUTE given to hold before 2026-12-28 still wakes its holder.)
	blueflute:   { name: 'BLUE FLUTE',   price: 0, kind: 'cure', cures: 'slp', reusable: true, held: { cure: 'slp' } },
	yellowflute: { name: 'YELLOW FLUTE', price: 0, kind: 'cure', cures: 'confusion', reusable: true },
	redflute:    { name: 'RED FLUTE',    price: 0, kind: 'cure', cures: 'attract', reusable: true },
	whiteflute:  { name: 'WHITE FLUTE',  price: 0, kind: 'flute', mode: 'white', steps: 250 },
	blackflute:  { name: 'BLACK FLUTE',  price: 0, kind: 'flute', mode: 'black', steps: 250 },
	greatball:   { name: 'GREAT BALL',   price: 600,  kind: 'ball', mult: 1.5 },
	ultraball:   { name: 'ULTRA BALL',   price: 1200, kind: 'ball', mult: 2 },
	potion:      { name: 'POTION',       price: 300,  kind: 'heal', amount: 20 },
	superpotion: { name: 'SUPER POTION', price: 700,  kind: 'heal', amount: 50 },
	hyperpotion: { name: 'HYPER POTION', price: 1200, kind: 'heal', amount: 200 },
	ether:       { name: 'ETHER',        price: 1200, kind: 'ether', amount: 10 },
	revive:      { name: 'REVIVE',       price: 1500, kind: 'revive' },
	// priced for the POSTGAME PREMIUM VENDOR (the league Centers) — nothing else
	// stocks it, so the price only bites there
	rarecandy:   { name: 'RARE CANDY',   price: 8000, kind: 'candy' },
	// Postgame dex tool. Alternate forms are not separate catchable POKeMON —
	// they are what a species BECOMES under weather, an item, an ability or a
	// fusion, and porting fifteen different trigger mechanisms (Gracidea, DNA
	// Splicers, Reveal Glass, Zen Mode, Schooling, Reins of Unity...) is a far
	// bigger job than making the dex completable. The PRISM is honest about being
	// the shortcut: it cycles a POKeMON through the forms it has.
	riftprism:   { name: 'RIFT PRISM',   price: 0,    kind: 'form' },
	// held items: give one to a party member from the bag
	oranberry:   { name: 'ORAN BERRY',   price: 100,  kind: 'held', held: { berryHeal: 10 } },
	sitrusberry: { name: 'SITRUS BERRY', price: 400,  kind: 'held', held: { berryHealFrac: 0.25 } },
	lumberry:    { name: 'LUM BERRY',    price: 500,  kind: 'held', held: { cure: 'any' } },
	chestoberry: { name: 'CHESTO BERRY', price: 150,  kind: 'held', held: { cure: 'slp' } },
	pechaberry:  { name: 'PECHA BERRY',  price: 150,  kind: 'held', held: { cure: 'psn' } },
	cheriberry:  { name: 'CHERI BERRY',  price: 150,  kind: 'held', held: { cure: 'par' } },
	rawstberry:  { name: 'RAWST BERRY',  price: 150,  kind: 'held', held: { cure: 'brn' } },
	aspearberry: { name: 'ASPEAR BERRY', price: 150,  kind: 'held', held: { cure: 'frz' } },
	persimberry: { name: 'PERSIM BERRY', price: 150,  kind: 'held', held: { cure: 'confusion' } },
	// Two Johto fruit trees (Route 35, Route 45) bear LEPPA BERRIES and there was no
	// entry for them, so harvesting one put a nameless, priceless, effectless id in
	// the bag. `ppRestore` is read by battle.js checkBerry — an entry with a payload
	// nothing reads is the same bug wearing a different hat.
	leppaberry:  { name: 'LEPPA BERRY',  price: 200,  kind: 'held', held: { ppRestore: 10 } },
	leftovers:   { name: 'LEFTOVERS',    price: 3000, kind: 'held', held: { endHealFrac: 1 / 16 } },
	everstone:   { name: 'EVERSTONE',    price: 200,  kind: 'held', held: {} }, // breeding: the holder's nature passes to the egg
	// regional CHARMS (owner-approved stand-in for "evolve while in that region"):
	// a holder evolves into its species' regional branch (regional_forms.js
	// pickEvo); held, never consumed. Not for sale: found on JohKanto's postgame
	// routes (items.js CODE_ITEM_BALLS).
	alolacharm:  { name: 'ALOLA CHARM',  price: 0, kind: 'held', held: { evoRegion: 'alola' } },
	galarcharm:  { name: 'GALAR CHARM',  price: 0, kind: 'held', held: { evoRegion: 'galar' } },
	hisuicharm:  { name: 'HISUI CHARM',  price: 0, kind: 'held', held: { evoRegion: 'hisui' } },
	destinyknot: { name: 'DESTINY KNOT', price: 3000, kind: 'held', held: {} }, // breeding: 5 IVs inherit instead of 3
	// nature mints (the five most-wanted) + the ability swapper
	adamantmint: { name: 'ADAMANT MINT', price: 4000, kind: 'mint', nature: 'adamant' },
	modestmint:  { name: 'MODEST MINT',  price: 4000, kind: 'mint', nature: 'modest' },
	jollymint:   { name: 'JOLLY MINT',   price: 4000, kind: 'mint', nature: 'jolly' },
	timidmint:   { name: 'TIMID MINT',   price: 4000, kind: 'mint', nature: 'timid' },
	carefulmint: { name: 'CAREFUL MINT', price: 4000, kind: 'mint', nature: 'careful' },
	abilitycapsule: { name: 'ABILITY CAPSULE', price: 5000, kind: 'capsule' },
	shinycharm:  { name: 'SHINY CHARM', price: 0, kind: 'charm' }, // dex milestone: triples wild shiny odds while owned
	blacksludge: { name: 'BLACK SLUDGE', price: 1500, kind: 'held', held: { sludge: true } },
	assaultvest: { name: 'ASSAULT VEST', price: 4000, kind: 'held', held: { assaultVest: true } },
	eviolite:    { name: 'EVIOLITE',     price: 4000, kind: 'held', held: { eviolite: true } },
	heavydutyboots: { name: 'HEAVY-DUTY BOOTS', price: 3000, kind: 'held', held: { bootsGuard: true } },
	weaknesspolicy: { name: 'WEAKNESS POLICY',  price: 3000, kind: 'held', held: { weakPolicy: true } },
	choiceband:  { name: 'CHOICE BAND',  price: 4800, kind: 'held', held: { choice: 'atk' } },
	choicespecs: { name: 'CHOICE SPECS', price: 4800, kind: 'held', held: { choice: 'spa' } },
	choicescarf: { name: 'CHOICE SCARF', price: 4800, kind: 'held', held: { choice: 'spe' } },
	lifeorb:     { name: 'LIFE ORB',     price: 4900, kind: 'held', held: { lifeOrb: true } },
	expertbelt:  { name: 'EXPERT BELT',  price: 3000, kind: 'held', held: { expertBelt: true } },
	muscleband:  { name: 'MUSCLE BAND',  price: 1500, kind: 'held', held: { catBoost: 'Physical' } },
	wiseglasses: { name: 'WISE GLASSES', price: 1500, kind: 'held', held: { catBoost: 'Special' } },
	focussash:   { name: 'FOCUS SASH',   price: 2000, kind: 'held', held: { sash: true } },
	quickclaw:   { name: 'QUICK CLAW',   price: 2000, kind: 'held', held: { quickClaw: true } },
	kingsrock:   { name: "KING'S ROCK",  price: 2000, kind: 'held', held: { flinch10: true } },
	rockyhelmet: { name: 'ROCKY HELMET', price: 2500, kind: 'held', held: { helmet: true } },
	shellbell:   { name: 'SHELL BELL',   price: 2000, kind: 'held', held: { shellBell: true } },
	brightpowder:{ name: 'BRIGHTPOWDER', price: 2500, kind: 'held', held: { evade: 0.9 } },
	widelens:    { name: 'WIDE LENS',    price: 1500, kind: 'held', held: { accBoost: 1.1 } },
	scopelens:   { name: 'SCOPE LENS',   price: 2000, kind: 'held', held: { critBoost: true } },
	lightclay:   { name: 'LIGHT CLAY',   price: 1500, kind: 'held', held: { screens8: true } },
	charcoal:    { name: 'CHARCOAL',     price: 1000, kind: 'held', held: { typeBoost: 'Fire' } },
	mysticwater: { name: 'MYSTIC WATER', price: 1000, kind: 'held', held: { typeBoost: 'Water' } },
	magnet:      { name: 'MAGNET',       price: 1000, kind: 'held', held: { typeBoost: 'Electric' } },
	miracleseed: { name: 'MIRACLE SEED', price: 1000, kind: 'held', held: { typeBoost: 'Grass' } },
	nevermeltice:{ name: 'NEVERMELTICE', price: 1000, kind: 'held', held: { typeBoost: 'Ice' } },
	blackbelt:   { name: 'BLACK BELT',   price: 1000, kind: 'held', held: { typeBoost: 'Fighting' } },
	poisonbarb:  { name: 'POISON BARB',  price: 1000, kind: 'held', held: { typeBoost: 'Poison' } },
	softsand:    { name: 'SOFT SAND',    price: 1000, kind: 'held', held: { typeBoost: 'Ground' } },
	sharpbeak:   { name: 'SHARP BEAK',   price: 1000, kind: 'held', held: { typeBoost: 'Flying' } },
	twistedspoon:{ name: 'TWISTEDSPOON', price: 1000, kind: 'held', held: { typeBoost: 'Psychic' } },
	silverpowder:{ name: 'SILVERPOWDER', price: 1000, kind: 'held', held: { typeBoost: 'Bug' } },
	hardstone:   { name: 'HARD STONE',   price: 1000, kind: 'held', held: { typeBoost: 'Rock' } },
	spelltag:    { name: 'SPELL TAG',    price: 1000, kind: 'held', held: { typeBoost: 'Ghost' } },
	dragonfang:  { name: 'DRAGON FANG',  price: 1000, kind: 'held', held: { typeBoost: 'Dragon' } },
	blackglasses:{ name: 'BLACKGLASSES', price: 1000, kind: 'held', held: { typeBoost: 'Dark' } },
	metalcoat:   { name: 'METAL COAT',   price: 1000, kind: 'held', held: { typeBoost: 'Steel' } },
	silkscarf:   { name: 'SILK SCARF',   price: 1000, kind: 'held', held: { typeBoost: 'Normal' } },
	// common overworld pickups that map onto shop items
	fullrestore: { name: 'FULL RESTORE', price: 0, kind: 'heal', amount: 999, cures: 'any' },
	maxpotion:   { name: 'MAX POTION',   price: 2500, kind: 'heal', amount: 999 },
	maxrevive:   { name: 'MAX REVIVE',   price: 4000, kind: 'revive', full: true },

	// STATUS CURES. The port had none: a burn or a paralysis could only be slept
	// off at a POKeMON CENTER, and the Full Heals and Antidotes that events hand
	// out across all three regions landed in the bag as dead weight.
	fullheal:    { name: 'FULL HEAL',    price: 600, kind: 'cure', cures: 'any' },
	antidote:    { name: 'ANTIDOTE',     price: 100, kind: 'cure', cures: 'psn' },
	parlyzheal:  { name: 'PARLYZ HEAL',  price: 200, kind: 'cure', cures: 'par' },
	awakening:   { name: 'AWAKENING',    price: 250, kind: 'cure', cures: 'slp' },
	burnheal:    { name: 'BURN HEAL',    price: 250, kind: 'cure', cures: 'brn' },
	iceheal:     { name: 'ICE HEAL',     price: 250, kind: 'cure', cures: 'frz' },
	healpowder:  { name: 'HEAL POWDER',  price: 300, kind: 'cure', cures: 'any' },

	// PP restoratives (the existing 'ether' kind tops up every move)
	maxether:    { name: 'MAX ETHER',    price: 2000, kind: 'ether', amount: 999 },
	elixer:      { name: 'ELIXIR',       price: 3000, kind: 'ether', amount: 10 },
	maxelixer:   { name: 'MAX ELIXIR',   price: 4500, kind: 'ether', amount: 999 },

	// ITEMS THE GROUND HANDS OUT THAT THE BAG DID NOT KNOW. 57 pickups across the
	// three regions named an id with no ITEMS entry, so they landed in the bag
	// with a name and no `kind` — unusable, unsellable, dead weight you had to
	// walk past a real item to collect. Two of them are pure spelling drift
	// between the decomp pickup and this table.
	maxelixir:   { name: 'MAX ELIXIR',   price: 4500, kind: 'ether', amount: 999 },   // pickups spell it -ir
	paralyzeheal: { name: 'PARLYZ HEAL', price: 200,  kind: 'cure', cures: 'par' },   // ...and -yze
	diveball:    { name: 'DIVE BALL',    price: 1000, kind: 'ball', mult: 1.5 },
	luxuryball:  { name: 'LUXURY BALL',  price: 1000, kind: 'ball', mult: 1 },
	// the two Hoenn incenses are held type boosters in everything but name
	laxincense:  { name: 'LAX INCENSE',  price: 2500, kind: 'held', held: { evade: 0.95 } },
	seaincense:  { name: 'SEA INCENSE',  price: 2000, kind: 'held', held: { typeBoost: 'Water' } },
	luckypunch:  { name: 'LUCKY PUNCH',  price: 1000, kind: 'held', held: { critBoost: true } },
	// shards and mail are sell/keepsake items in the source games too
	redshard:    { name: 'RED SHARD',    price: 1000, kind: 'sell' },
	blueshard:   { name: 'BLUE SHARD',   price: 1000, kind: 'sell' },
	yellowshard: { name: 'YELLOW SHARD', price: 1000, kind: 'sell' },
	greenshard:  { name: 'GREEN SHARD',  price: 1000, kind: 'sell' },
	// Crystal's FLOWER MAIL: what RANDY's KENYA carries to Route 31
	flowermail:  { name: 'FLOWER MAIL',  price: 50, kind: 'misc' },
	orangemail:  { name: 'ORANGE MAIL',  price: 50, kind: 'misc' },
	wavemail:    { name: 'WAVE MAIL',    price: 50, kind: 'misc' },
	woodmail:    { name: 'WOOD MAIL',    price: 50, kind: 'misc' },
	shadowmail:  { name: 'SHADOW MAIL',  price: 50, kind: 'misc' },
	mechmail:    { name: 'MECH MAIL',    price: 50, kind: 'misc' },
	glittermail: { name: 'GLITTER MAIL', price: 50, kind: 'misc' },
	tropicmail:  { name: 'TROPIC MAIL',  price: 50, kind: 'misc' },
	beadmail:    { name: 'BEAD MAIL',    price: 50, kind: 'misc' },

	// vending-machine drinks and the herbal remedies, all plain heals
	freshwater:  { name: 'FRESH WATER',  price: 200, kind: 'heal', amount: 50 },
	sodapop:     { name: 'SODA POP',     price: 300, kind: 'heal', amount: 60 },
	lemonade:    { name: 'LEMONADE',     price: 350, kind: 'heal', amount: 80 },
	moomoomilk:  { name: 'MOOMOO MILK',  price: 500, kind: 'heal', amount: 100 },
	berryjuice:  { name: 'BERRY JUICE',  price: 100, kind: 'heal', amount: 20 },
	energypowder:{ name: 'ENERGYPOWDER', price: 500, kind: 'heal', amount: 50 },
	energyroot:  { name: 'ENERGY ROOT',  price: 800, kind: 'heal', amount: 200 },
	revivalherb: { name: 'REVIVAL HERB', price: 2800, kind: 'revive', full: true },

	masterball:  { name: 'MASTER BALL',  price: 0, kind: 'ball', mult: 255 },

	// held items events hand out
	// exp is awarded per-ACTIVE mon (grantExp), so a benched holder gets nothing
	// without this flag; it earns half without reducing the fighter's share
	expshare:    { name: 'EXP. SHARE',   price: 3000, kind: 'held', held: { expShare: true } },
	smokeball:   { name: 'SMOKE BALL',   price: 800,  kind: 'held', held: { fleeAlways: true } },
	luckyegg:    { name: 'LUCKY EGG',    price: 0,    kind: 'held', held: { expBoost: 1.5 } },
	amuletcoin:  { name: 'AMULET COIN',  price: 0,    kind: 'held', held: { moneyBoost: 2 } },
	focusband:   { name: 'FOCUS BAND',   price: 2000, kind: 'held', held: { focusBand: true } },
	goldberry:   { name: 'GOLD BERRY',   price: 300,  kind: 'held', held: { berryHeal: 30 } },
	berry:       { name: 'BERRY',        price: 100,  kind: 'held', held: { berryHeal: 10 } },
	pinkbow:     { name: 'PINK BOW',     price: 1000, kind: 'held', held: { typeBoost: 'Normal' } },
	polkadotbow: { name: 'POLKADOT BOW', price: 1000, kind: 'held', held: { typeBoost: 'Normal' } },

	// treasure: no use beyond selling, which is exactly what they are for
	nugget:      { name: 'NUGGET',       price: 10000, kind: 'sell' },
	bigpearl:    { name: 'BIG PEARL',    price: 7500,  kind: 'sell' },
	pearl:       { name: 'PEARL',        price: 2000,  kind: 'sell' },
	starpiece:   { name: 'STAR PIECE',   price: 9800,  kind: 'sell' },
	stardust:    { name: 'STARDUST',     price: 2000,  kind: 'sell' },
	bigmushroom: { name: 'BIG MUSHROOM', price: 5000,  kind: 'sell' },
	tinymushroom:{ name: 'TINYMUSHROOM', price: 1000,  kind: 'sell' },
	heartscale:  { name: 'HEART SCALE',  price: 100,   kind: 'sell' },
	shoalshell:  { name: 'SHOAL SHELL',  price: 200,   kind: 'sell' },
	shoalsalt:   { name: 'SHOAL SALT',   price: 200,   kind: 'sell' },
	slowpoketail:{ name: 'SLOWPOKETAIL', price: 9800,  kind: 'sell' },

	// KEY ITEMS. No effect to invoke — the port gates progression through badges
	// and blockers rather than inventory — but they must at least read as
	// themselves in the bag instead of as a squashed "SILPHSCOPE".
	itemfinder:  { name: 'ITEMFINDER',   price: 0, kind: 'key' },
	coincase:    { name: 'COIN CASE',    price: 0, kind: 'key' },
	pokeblockcase: { name: 'POKeBLOCK CASE', price: 0, kind: 'key' },   // pokeblock_case.js
	townmap:     { name: 'TOWN MAP',     price: 0, kind: 'key' },
	escaperope:  { name: 'ESCAPE ROPE',  price: 0, kind: 'key' },
	machbike:    { name: 'MACH BIKE',    price: 0, kind: 'key' },
	acrobike:    { name: 'ACRO BIKE',    price: 0, kind: 'key' },
	bicycle:     { name: 'BICYCLE',      price: 0, kind: 'key' },
	gsball:      { name: 'GS BALL',      price: 0, kind: 'key' },
	tea:         { name: 'TEA',          price: 0, kind: 'key' },
	tripass:     { name: 'TRI-PASS',     price: 0, kind: 'key' },
	rainbowpass: { name: 'RAINBOW PASS', price: 0, kind: 'key' },
	ssticket:    { name: 'S.S. TICKET',  price: 0, kind: 'key' },
	bikevoucher: { name: 'BIKE VOUCHER', price: 0, kind: 'key' },
	cardkey:     { name: 'CARD KEY',     price: 0, kind: 'key' },
	liftkey:     { name: 'LIFT KEY',     price: 0, kind: 'key' },
	basementkey: { name: 'BASEMENT KEY', price: 0, kind: 'key' },
	secretkey:   { name: 'SECRET KEY',   price: 0, kind: 'key' },
	storagekey:  { name: 'STORAGE KEY',  price: 0, kind: 'key' },
	silphscope:  { name: 'SILPH SCOPE',  price: 0, kind: 'key' },
	squirtbottle:{ name: 'SQUIRTBOTTLE', price: 0, kind: 'key' },
	secretpotion:{ name: 'SECRETPOTION', price: 0, kind: 'key' },
	clearbell:   { name: 'CLEAR BELL',   price: 0, kind: 'key' },
	silverwing:  { name: 'SILVER WING',  price: 0, kind: 'key' },
	rainbowwing: { name: 'RAINBOW WING', price: 0, kind: 'key' },
	redscale:    { name: 'RED SCALE',    price: 0, kind: 'key' },
	mysteryegg:  { name: 'MYSTERY EGG',  price: 0, kind: 'key' },
	machinepart: { name: 'MACHINE PART', price: 0, kind: 'key' },
	lostitem:    { name: 'LOST ITEM',    price: 0, kind: 'key' },
	devongoods:  { name: 'DEVON GOODS',  price: 0, kind: 'key' },
	devonscope:  { name: 'DEVON SCOPE',  price: 0, kind: 'key' },
	gogoggles:   { name: 'GO-GOGGLES',   price: 0, kind: 'key' },
	wailmerpail: { name: 'WAILMER PAIL', price: 0, kind: 'key' },
	scanner:     { name: 'SCANNER',      price: 0, kind: 'key' },
	magmaemblem: { name: 'MAGMA EMBLEM', price: 0, kind: 'key' },
	meteorite:   { name: 'METEORITE',    price: 0, kind: 'key' },
	oldseamap:   { name: 'OLD SEA MAP',  price: 0, kind: 'key' },
	// fossils: revived at the museum in the source games, inert here
	rootfossil:  { name: 'ROOT FOSSIL',  price: 0, kind: 'key' },
	clawfossil:  { name: 'CLAW FOSSIL',  price: 0, kind: 'key' },
	domefossil:  { name: 'DOME FOSSIL',  price: 0, kind: 'key' },
	helixfossil: { name: 'HELIX FOSSIL', price: 0, kind: 'key' },
	oldamber:    { name: 'OLD AMBER',    price: 0, kind: 'key' },
	// SINNOH's: what its scripts and item balls hand over that no other region has. The fossils revive like the
	// others (ow_places.js FOSSIL_MONS); HONEY is slathered on its honey trees (ow_sinnoh.js); the rest are the
	// keys and keepsakes of its story, held so the scripts that check for them read true.
	skullfossil: { name: 'SKULL FOSSIL', price: 0, kind: 'key' },
	armorfossil: { name: 'ARMOR FOSSIL', price: 0, kind: 'key' },
	honey:       { name: 'HONEY',        price: 100, kind: 'misc' },
	oddkeystone: { name: 'ODD KEYSTONE', price: 0, kind: 'misc' },
	// the PLATES and type incenses boost their type when held, like CHARCOAL and its kin; the rest are held or
	// sold as they are (their own battle effects are not modelled)
	icicleplate: { name: 'ICICLE PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Ice' } },
	dracoplate: { name: 'DRACO PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Dragon' } },
	dreadplate: { name: 'DREAD PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Dark' } },
	earthplate: { name: 'EARTH PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Ground' } },
	fistplate: { name: 'FIST PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Fighting' } },
	flameplate: { name: 'FLAME PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Fire' } },
	insectplate: { name: 'INSECT PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Bug' } },
	ironplate: { name: 'IRON PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Steel' } },
	meadowplate: { name: 'MEADOW PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Grass' } },
	mindplate: { name: 'MIND PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Psychic' } },
	skyplate: { name: 'SKY PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Flying' } },
	splashplate: { name: 'SPLASH PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Water' } },
	spookyplate: { name: 'SPOOKY PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Ghost' } },
	stoneplate: { name: 'STONE PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Rock' } },
	toxicplate: { name: 'TOXIC PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Poison' } },
	zapplate: { name: 'ZAP PLATE', price: 1000, kind: 'held', held: { typeBoost: 'Electric' } },
	oddincense: { name: 'ODD INCENSE', price: 2000, kind: 'held', held: { typeBoost: 'Psychic' } },
	rockincense: { name: 'ROCK INCENSE', price: 2000, kind: 'held', held: { typeBoost: 'Rock' } },
	roseincense: { name: 'ROSE INCENSE', price: 2000, kind: 'held', held: { typeBoost: 'Grass' } },
	waveincense: { name: 'WAVE INCENSE', price: 2000, kind: 'held', held: { typeBoost: 'Water' } },
	adamantorb:  { name: 'ADAMANT ORB',  price: 0, kind: 'held', held: { typeBoost: 'Dragon' } },
	lustrousorb: { name: 'LUSTROUS ORB', price: 0, kind: 'held', held: { typeBoost: 'Water' } },
	fullincense: { name: 'FULL INCENSE', price: 2000, kind: 'misc' },
	luckincense: { name: 'LUCK INCENSE', price: 2000, kind: 'misc' },
	pureincense: { name: 'PURE INCENSE', price: 2000, kind: 'misc' },
	bigroot:     { name: 'BIG ROOT',     price: 1000, kind: 'held', held: { drainBoost: 1.3 } },   // draining moves and LEECH SEED heal its holder 1.3x
	gripclaw:    { name: 'GRIP CLAW',    price: 1000, kind: 'misc' },
	ironball:    { name: 'IRON BALL',    price: 1000, kind: 'misc' },
	laggingtail: { name: 'LAGGING TAIL', price: 1000, kind: 'misc' },
	shedshell:   { name: 'SHED SHELL',   price: 1000, kind: 'misc' },
	pokedoll:    { name: 'POKe DOLL',    price: 1000, kind: 'misc' },
	oldgateau:   { name: 'OLD GATEAU',   price: 200, kind: 'misc' },
	healball:    { name: 'HEAL BALL',    price: 300, kind: 'ball', mult: 1 },
	gracidea:    { name: 'GRACIDEA',     price: 0, kind: 'key' },
	lunarwing:   { name: 'LUNAR WING',   price: 0, kind: 'key' },
	oldcharm:    { name: 'OLD CHARM',    price: 0, kind: 'key' },
	parcel:      { name: 'PARCEL',       price: 0, kind: 'key' },
	coupon1:     { name: 'COUPON 1',     price: 0, kind: 'key' },
	coupon2:     { name: 'COUPON 2',     price: 0, kind: 'key' },
	coupon3:     { name: 'COUPON 3',     price: 0, kind: 'key' },
	workskey:    { name: 'WORKS KEY',    price: 0, kind: 'key' },
	suitekey:    { name: 'SUITE KEY',    price: 0, kind: 'key' },
	galactickey: { name: 'GALACTIC KEY', price: 0, kind: 'key' },
	azureflute:  { name: 'AZURE FLUTE',  price: 0, kind: 'key' },   // CELESTIC TOWN's elder; played at the top of SPEAR PILLAR
	rotomkey:    { name: 'SECRET KEY',   price: 0, kind: 'key' },   // PROF. ROWAN's, for ROTOM's room (secretkey is CINNABAR GYM's)
	vsrecorder:  { name: 'VS. RECORDER', price: 0, kind: 'key' },
	dowsingmachine: { name: 'DOWSING MCHN', price: 0, kind: 'key' },
	pokeradar:   { name: 'POKe RADAR',   price: 0, kind: 'key' },
	journal:     { name: 'JOURNAL',      price: 0, kind: 'key' },
	// UNOVA's: what its scripts, item balls and shops hand over that no other region has. The two evolution items
	// carry their own evolutions (addItemEvos, below); the rocks make the weather their holder calls last 8 turns;
	// the AIR BALLOON keeps GROUND moves off until a hit pops it; the ZOOM LENS helps whoever moves second. METAL
	// POWDER and MIRACLEBERRY are only held by its trainers' POKeMON.
	boardingpass:{ name: 'BOARDING PASS', price: 0, kind: 'key' },   // the planes at MISTRALTON and LENTIMAS
	memberscard: { name: 'MEMBERS CARD', price: 0, kind: 'key' },    // the mall's top floor
	datadisk:    { name: 'DATA DISK',    price: 0, kind: 'key' },
	coverfossil: { name: 'COVER FOSSIL', price: 0, kind: 'key' },
	plumefossil: { name: 'PLUME FOSSIL', price: 0, kind: 'key' },
	casteliacone:{ name: 'CASTELIACONE', price: 100, kind: 'cure', cures: 'any' },
	shellstone:  { name: 'SHELL STONE',  price: 2100, kind: 'stone', evolves: { karrablast: 'escavalier', shelmet: 'accelgor' } },
	magicribbon: { name: 'MAGIC RIBBON', price: 3000, kind: 'stone', evolves: { eevee: 'sylveon' } },
	damprock:    { name: 'DAMP ROCK',    price: 200, kind: 'held', held: { weatherRock: 'rain' } },
	heatrock:    { name: 'HEAT ROCK',    price: 200, kind: 'held', held: { weatherRock: 'sun' } },
	smoothrock:  { name: 'SMOOTH ROCK',  price: 200, kind: 'held', held: { weatherRock: 'sand' } },
	icyrock:     { name: 'ICY ROCK',     price: 200, kind: 'held', held: { weatherRock: 'hail' } },
	airballoon:  { name: 'AIR BALLOON',  price: 2000, kind: 'held', held: { airBalloon: true } },
	zoomlens:    { name: 'ZOOM LENS',    price: 200, kind: 'held', held: { zoomLens: 1.2 } },
	metalpowder: { name: 'METAL POWDER', price: 10,  kind: 'held', held: { dittoDef: 1.5 } },
	miracleberry:{ name: 'MIRACLEBERRY', price: 150, kind: 'held', held: { cure: 'any' } },

	// ---- the long tail the three decomps hand out ----
	// specialty balls (catch rate follows the ball's usual role; the situational
	// ones settle on a flat bonus rather than faking a condition the port
	// doesn't track)
	premierball: { name: 'PREMIER BALL', price: 200,  kind: 'ball', mult: 1 },
	timerball:   { name: 'TIMER BALL',   price: 1000, kind: 'ball', mult: 1.5 },
	repeatball:  { name: 'REPEAT BALL',  price: 1000, kind: 'ball', mult: 1.5 },
	nestball:    { name: 'NEST BALL',    price: 1000, kind: 'ball', mult: 1.5 },
	netball:     { name: 'NET BALL',     price: 1000, kind: 'ball', mult: 1.5 },
	fastball:    { name: 'FAST BALL',    price: 1000, kind: 'ball', mult: 1.5 },
	friendball:  { name: 'FRIEND BALL',  price: 1000, kind: 'ball', mult: 1 },
	heavyball:   { name: 'HEAVY BALL',   price: 1000, kind: 'ball', mult: 1.5 },
	levelball:   { name: 'LEVEL BALL',   price: 1000, kind: 'ball', mult: 1.5 },
	loveball:    { name: 'LOVE BALL',    price: 1000, kind: 'ball', mult: 1.5 },
	lureball:    { name: 'LURE BALL',    price: 1000, kind: 'ball', mult: 1.5 },
	moonball:    { name: 'MOON BALL',    price: 1000, kind: 'ball', mult: 1.5 },
	quickball:   { name: 'QUICK BALL',   price: 1000, kind: 'ball', mult: 1 },
	duskball:    { name: 'DUSK BALL',    price: 1000, kind: 'ball', mult: 1 },

	elixir:      { name: 'ELIXIR',       price: 3000, kind: 'ether', amount: 10 }, // US spelling: both reach here
	lavacookie:  { name: 'LAVA COOKIE',  price: 200,  kind: 'heal', amount: 20, cures: 'any' },
	ragecandybar:{ name: 'RAGECANDYBAR', price: 300,  kind: 'heal', amount: 20 },

	// gen-2 cure berries + the flavour berries, all held
	psncureberry:{ name: 'PSNCUREBERRY', price: 150, kind: 'held', held: { cure: 'psn' } },
	przcureberry:{ name: 'PRZCUREBERRY', price: 150, kind: 'held', held: { cure: 'par' } },
	bitterberry: { name: 'BITTER BERRY', price: 150, kind: 'held', held: { cure: 'confusion' } },
	mysteryberry:{ name: 'MYSTERYBERRY', price: 150, kind: 'held', held: { cure: 'any' } },
	figyberry:   { name: 'FIGY BERRY',   price: 100, kind: 'held', held: { berryHealFrac: 0.125 } },
	iapapaberry: { name: 'IAPAPA BERRY', price: 100, kind: 'held', held: { berryHealFrac: 0.125 } },
	enigmaberry: { name: 'ENIGMA BERRY', price: 100, kind: 'held', held: { berryHealFrac: 0.25 } },
	lansatberry: { name: 'LANSAT BERRY', price: 200, kind: 'held', held: { critBoost: true } },
	// at ≤¼ HP it sharply raises a random stat — read by checkBerry
	starfberry:  { name: 'STARF BERRY',  price: 200, kind: 'held', held: { starfBoost: 2 } },
	// berry-blender stock: nothing to do here but be sellable
	belueberry:  { name: 'BELUE BERRY',  price: 20, kind: 'sell' },
	durinberry:  { name: 'DURIN BERRY',  price: 20, kind: 'sell' },
	pamtreberry: { name: 'PAMTRE BERRY', price: 20, kind: 'sell' },
	razzberry:   { name: 'RAZZ BERRY',   price: 20, kind: 'sell' },
	spelonberry: { name: 'SPELON BERRY', price: 20, kind: 'sell' },
	watmelberry: { name: 'WATMEL BERRY', price: 20, kind: 'sell' },
	goldteeth:   { name: 'GOLD TEETH',   price: 0,  kind: 'key' },
	// completion capstones — granted, never sold
	dexcrown:    { name: 'DEX CROWN',    price: 0,  kind: 'key' },
	legendcharm: { name: 'LEGEND CHARM', price: 0,  kind: 'key' },
	redscap:     { name: "RED'S CAP",    price: 0,  kind: 'key' },

	// held items
	whiteherb:   { name: 'WHITE HERB',   price: 1000, kind: 'held', held: { whiteHerb: true } },
	mentalherb:  { name: 'MENTAL HERB',  price: 1000, kind: 'held', held: { mentalHerb: true } },
	// held by your LEAD, it wards off a third of would-be wild encounters —
	// read by the step handler in main.js
	cleansetag:  { name: 'CLEANSE TAG',  price: 1000, kind: 'held', held: { cleanseTag: true } },
	machobrace:  { name: 'MACHO BRACE',  price: 3000, kind: 'held', held: { evBoost: 2 } },
	soothebell:  { name: 'SOOTHE BELL',  price: 1000, kind: 'held', held: { friendBoost: 2 } },
	blackbelti:  { name: 'BLACK BELT',   price: 1000, kind: 'held', held: { typeBoost: 'Fighting' } },

	// X ITEMS — in-battle stat boosters, GBA rules (+1 stage). battle.js's
	// useItem has the `xitem` branch; DIRE HIT is bottled Focus Energy and
	// GUARD SPEC. lays Mist on your side.
	xattack:     { name: 'X ATTACK',   price: 500,  kind: 'xitem', boost: { atk: 1 } },
	xdefend:     { name: 'X DEFEND',   price: 550,  kind: 'xitem', boost: { def: 1 } },
	xspeed:      { name: 'X SPEED',    price: 350,  kind: 'xitem', boost: { spe: 1 } },
	xspecial:    { name: 'X SPECIAL',  price: 350,  kind: 'xitem', boost: { spa: 1 } },
	xspdef:      { name: 'X SP. DEF',  price: 350,  kind: 'xitem', boost: { spd: 1 } },
	xaccuracy:   { name: 'X ACCURACY', price: 950,  kind: 'xitem', boost: { acc: 1 } },
	direhit:     { name: 'DIRE HIT',   price: 650,  kind: 'xitem', crit: true },
	guardspec:   { name: 'GUARD SPEC.', price: 700, kind: 'xitem', guard: true },
	// repel steps — nothing read these until now, so all three were dead weight
	// you could buy. `kind: 'repel'` so the bag actually actions them.
	repel:       { name: 'REPEL',      price: 350,  kind: 'repel', steps: 100 },
	superrepel:  { name: 'SUPER REPEL', price: 500, kind: 'repel', steps: 200 },
	maxrepel:    { name: 'MAX REPEL',  price: 700,  kind: 'repel', steps: 250 },
	ppup:        { name: 'PP UP',      price: 0,    kind: 'ppup' },              // +1 PP stage (20% of base, max 3) on a chosen move
	ppmax:       { name: 'PP MAX',     price: 0,    kind: 'ppup', ppMax: true }, // maxes a chosen move's PP stages
	// contest scarves and mail: cosmetic in the source games too
	redscarf:    { name: 'RED SCARF',    price: 100, kind: 'misc' },
	bluescarf:   { name: 'BLUE SCARF',   price: 100, kind: 'misc' },
	greenscarf:  { name: 'GREEN SCARF',  price: 100, kind: 'misc' },
	pinkscarf:   { name: 'PINK SCARF',   price: 100, kind: 'misc' },
	yellowscarf: { name: 'YELLOW SCARF', price: 100, kind: 'misc' },
	eonmail:     { name: 'EON MAIL',     price: 50,  kind: 'misc' },
	harbormail:  { name: 'HARBOR MAIL',  price: 50,  kind: 'misc' },
	letter:      { name: 'LETTER',       price: 0,   kind: 'key' },

	// remaining key items
	oaksparcel:  { name: "OAK'S PARCEL", price: 0, kind: 'key' },
	pokeflute:   { name: 'POKe FLUTE',   price: 0, kind: 'key' },
	bluecard:    { name: 'BLUE CARD',    price: 0, kind: 'key' },
	contestpass: { name: 'CONTEST PASS', price: 0, kind: 'key' },
	famechecker: { name: 'FAME CHECKER', price: 0, kind: 'key' },
	teachytv:    { name: 'TEACHY TV',    price: 0, kind: 'key' },
	powderjar:   { name: 'POWDER JAR',   price: 0, kind: 'key' },
	sootsack:    { name: 'SOOT SACK',    price: 0, kind: 'key' },
	pass:        { name: 'PASS',         price: 0, kind: 'key' },
	ruby:        { name: 'RUBY',         price: 0, kind: 'key' },
	sapphire:    { name: 'SAPPHIRE',     price: 0, kind: 'key' },
	room1key:    { name: 'ROOM 1 KEY',   price: 0, kind: 'key' },
	room2key:    { name: 'ROOM 2 KEY',   price: 0, kind: 'key' },
	room4key:    { name: 'ROOM 4 KEY',   price: 0, kind: 'key' },
	room6key:    { name: 'ROOM 6 KEY',   price: 0, kind: 'key' },
	// fishing rods: use from the bag while facing water
	oldrod:      { name: 'OLD ROD',      price: 500,  kind: 'rod', tier: 1 },
	goodrod:     { name: 'GOOD ROD',     price: 2500, kind: 'rod', tier: 2 },
	superrod:    { name: 'SUPER ROD',    price: 8000, kind: 'rod', tier: 3 },
	// evolution stones + one-off evolution items (use on a party member whose
	// species evolves with it; species_extra evos carry the item ids)
	firestone:   { name: 'FIRE STONE',    price: 2100, kind: 'stone' },
	waterstone:  { name: 'WATER STONE',   price: 2100, kind: 'stone' },
	thunderstone:{ name: 'THUNDERSTONE',  price: 2100, kind: 'stone' },
	leafstone:   { name: 'LEAF STONE',    price: 2100, kind: 'stone' },
	moonstone:   { name: 'MOON STONE',    price: 2100, kind: 'stone' },
	sunstone:    { name: 'SUN STONE',     price: 2100, kind: 'stone' },
	shinystone:  { name: 'SHINY STONE',   price: 3000, kind: 'stone' },
	vsseeker:    { name: 'VS SEEKER',     price: 500,  kind: 'seeker' }, // reusable: re-arms this map's beaten trainers at badge-scaled levels
	duskstone:   { name: 'DUSK STONE',    price: 3000, kind: 'stone' },
	dawnstone:   { name: 'DAWN STONE',    price: 3000, kind: 'stone' },
	icestone:    { name: 'ICE STONE',     price: 3000, kind: 'stone' },
	linkingcord: { name: 'LINKING CORD',  price: 4000, kind: 'stone' },
	ovalstone:   { name: 'OVAL STONE',    price: 2100, kind: 'stone' },
	protector:   { name: 'PROTECTOR',     price: 3000, kind: 'stone' },
	dragonscale: { name: 'DRAGON SCALE',  price: 3000, kind: 'stone' },
	electirizer: { name: 'ELECTIRIZER',   price: 3000, kind: 'stone' },
	magmarizer:  { name: 'MAGMARIZER',    price: 3000, kind: 'stone' },
	upgrade:     { name: 'UP-GRADE',      price: 3000, kind: 'stone' },
	dubiousdisc: { name: 'DUBIOUS DISC',  price: 3000, kind: 'stone' },
	prismscale:  { name: 'PRISM SCALE',   price: 3000, kind: 'stone' },
	razorfang:   { name: 'RAZOR FANG',    price: 3000, kind: 'stone' },
	razorclaw:   { name: 'RAZOR CLAW',    price: 3000, kind: 'stone' },
	reapercloth: { name: 'REAPER CLOTH',  price: 3000, kind: 'stone' },
	deepseatooth:{ name: 'DEEPSEATOOTH',  price: 3000, kind: 'stone' },
	deepseascale:{ name: 'DEEPSEASCALE',  price: 3000, kind: 'stone' },
	whippeddream:{ name: 'WHIPPED DREAM', price: 3000, kind: 'stone' },
	sachet:      { name: 'SACHET',        price: 3000, kind: 'stone' },
	// HMs — reusable field-move discs (kind 'hm' so they're never consumed).
	// Teach one to a compatible POKeMON, then use the move from the party menu.
	hm1: { name: 'HM01 CUT',        price: 0, kind: 'hm' },
	hm2: { name: 'HM02 FLY',        price: 0, kind: 'hm' },
	hm3: { name: 'HM03 SURF',       price: 0, kind: 'hm' },
	hm4: { name: 'HM04 STRENGTH',   price: 0, kind: 'hm' },
	hm5: { name: 'HM05 FLASH',      price: 0, kind: 'hm' },
	hm6: { name: 'HM06 ROCK SMASH', price: 0, kind: 'hm' },
	hm7: { name: 'HM07 WATERFALL',  price: 0, kind: 'hm' },
	hm8: { name: 'HM08 DIVE',       price: 0, kind: 'hm' },
	hmrockclimb: { name: 'HM ROCK CLIMB', price: 0, kind: 'hm' },   // SINNOH's own (items.js CODE_ITEM_BALLS: ROUTE 217)
	// UNOVA's five, named by their move: listed so that teaching one never uses it up
	hmcut:       { name: 'HM CUT',       price: 0, kind: 'hm' },
	hmfly:       { name: 'HM FLY',       price: 0, kind: 'hm' },
	hmsurf:      { name: 'HM SURF',      price: 0, kind: 'hm' },
	hmstrength:  { name: 'HM STRENGTH',  price: 0, kind: 'hm' },
	hmwaterfall: { name: 'HM WATERFALL', price: 0, kind: 'hm' },

	// vitamins — +10 EVs in one stat (252/stat, 510 total; stats fold in on recalc)
	hpup:    { name: 'HP UP',    price: 4900, kind: 'vitamin', stat: 'hp' },
	protein: { name: 'PROTEIN',  price: 4900, kind: 'vitamin', stat: 'atk' },
	iron:    { name: 'IRON',     price: 4900, kind: 'vitamin', stat: 'def' },
	calcium: { name: 'CALCIUM',  price: 4900, kind: 'vitamin', stat: 'spa' },
	zinc:    { name: 'ZINC',     price: 4900, kind: 'vitamin', stat: 'spd' },
	carbos:  { name: 'CARBOS',   price: 4900, kind: 'vitamin', stat: 'spe' },

	// late-gen evolution items — 12 species were unevolvable because these were
	// never obtainable (the evo data referenced them; the bag never stocked them)
	galaricacuff:      { name: 'GALARICA CUFF',      price: 3000, kind: 'stone' },
	galaricawreath:    { name: 'GALARICA WREATH',    price: 3000, kind: 'stone' },
	tartapple:         { name: 'TART APPLE',         price: 3000, kind: 'stone' },
	sweetapple:        { name: 'SWEET APPLE',        price: 3000, kind: 'stone' },
	syrupyapple:       { name: 'SYRUPY APPLE',       price: 3000, kind: 'stone' },
	crackedpot:        { name: 'CRACKED POT',        price: 3000, kind: 'stone' },
	chippedpot:        { name: 'CHIPPED POT',        price: 3000, kind: 'stone' },
	auspiciousarmor:   { name: 'AUSPICIOUS ARMOR',   price: 3000, kind: 'stone' },
	maliciousarmor:    { name: 'MALICIOUS ARMOR',    price: 3000, kind: 'stone' },
	unremarkableteacup:{ name: 'UNREMARKABLE TEACUP', price: 3000, kind: 'stone' },
	masterpieceteacup: { name: 'MASTERPIECE TEACUP', price: 3000, kind: 'stone' },
	metalalloy:        { name: 'METAL ALLOY',        price: 3000, kind: 'stone' },

	// TMs — reusable move discs sold at marts (id = tm + move id; the teach flow
	// derives the move from the id and checks the machine-compat table)
	tmthunderbolt:   { name: 'TM THUNDERBOLT',    price: 3000, kind: 'tm' },
	tmflamethrower:  { name: 'TM FLAMETHROWER',   price: 3000, kind: 'tm' },
	tmicebeam:       { name: 'TM ICE BEAM',       price: 3000, kind: 'tm' },
	tmenergyball:    { name: 'TM ENERGY BALL',    price: 3000, kind: 'tm' },
	tmsludgebomb:    { name: 'TM SLUDGE BOMB',    price: 3000, kind: 'tm' },
	tmpsychic:       { name: 'TM PSYCHIC',        price: 3000, kind: 'tm' },
	tmshadowball:    { name: 'TM SHADOW BALL',    price: 3000, kind: 'tm' },
	tmdazzlinggleam: { name: 'TM DAZZLING GLEAM', price: 3000, kind: 'tm' },
	tmdragonclaw:    { name: 'TM DRAGON CLAW',    price: 3000, kind: 'tm' },
	tmearthquake:    { name: 'TM EARTHQUAKE',     price: 5000, kind: 'tm' },
	tmrockslide:     { name: 'TM ROCK SLIDE',     price: 2500, kind: 'tm' },
	tmbrickbreak:    { name: 'TM BRICK BREAK',    price: 2500, kind: 'tm' },
	tmxscissor:      { name: 'TM X-SCISSOR',      price: 2500, kind: 'tm' },
	tmaerialace:     { name: 'TM AERIAL ACE',     price: 2000, kind: 'tm' },
	tmflashcannon:   { name: 'TM FLASH CANNON',   price: 2500, kind: 'tm' },
	tmdarkpulse:     { name: 'TM DARK PULSE',     price: 2500, kind: 'tm' },
	tmwaterpulse:    { name: 'TM WATER PULSE',    price: 2000, kind: 'tm' },
	tmthunderwave:   { name: 'TM THUNDER WAVE',   price: 1500, kind: 'tm' },
	tmwillowisp:     { name: 'TM WILL-O-WISP',    price: 1500, kind: 'tm' },
	tmtoxic:         { name: 'TM TOXIC',          price: 1500, kind: 'tm' },
	tmprotect:       { name: 'TM PROTECT',        price: 1500, kind: 'tm' },
	tmsubstitute:    { name: 'TM SUBSTITUTE',     price: 2000, kind: 'tm' },
	tmswordsdance:   { name: 'TM SWORDS DANCE',   price: 2500, kind: 'tm' },
	tmcalmmind:      { name: 'TM CALM MIND',      price: 2500, kind: 'tm' },
	tmnastyplot:     { name: 'TM NASTY PLOT',     price: 2500, kind: 'tm' },
	tmbulkup:        { name: 'TM BULK UP',        price: 2500, kind: 'tm' },
	tmroost:         { name: 'TM ROOST',          price: 2000, kind: 'tm' },
	tmstealthrock:   { name: 'TM STEALTH ROCK',   price: 2500, kind: 'tm' },
	// sold only in UNOVA (NIMBASA's TM shop, the mall): a counter needs a name and a price
	tmreflect:       { name: 'TM REFLECT',        price: 2000, kind: 'tm' },
	tmlightscreen:   { name: 'TM LIGHT SCREEN',   price: 2000, kind: 'tm' },
	tmbulldoze:      { name: 'TM BULLDOZE',       price: 2500, kind: 'tm' },
	tmblizzard:      { name: 'TM BLIZZARD',       price: 5000, kind: 'tm' },
	tmthunder:       { name: 'TM THUNDER',        price: 5000, kind: 'tm' },
	tmfireblast:     { name: 'TM FIRE BLAST',     price: 5000, kind: 'tm' },
	tmhyperbeam:     { name: 'TM HYPER BEAM',     price: 7500, kind: 'tm' },
	// sold only in KALOS (the CENTERs' second clerks, the BATTLE MAISON)
	tmdig:           { name: 'TM DIG',               price: 2000, kind: 'tm' },
	tmpoisonjab:     { name: 'TM POISON JAB',        price: 2500, kind: 'tm' },
	tmsafeguard:     { name: 'TM SAFEGUARD',         price: 2000, kind: 'tm' },
	tmhail:          { name: 'TM HAIL',              price: 2000, kind: 'tm' },
	tmsandstorm:     { name: 'TM SANDSTORM',         price: 2000, kind: 'tm' },
	tmsunnyday:      { name: 'TM SUNNY DAY',         price: 2000, kind: 'tm' },
	tmraindance:     { name: 'TM RAIN DANCE',        price: 2000, kind: 'tm' },
	tmstrugglebug:   { name: 'TM STRUGGLE BUG',      price: 1500, kind: 'tm' },
	tmfocusblast:    { name: 'TM FOCUS BLAST',       price: 5000, kind: 'tm' },
	tmoverheat:      { name: 'TM OVERHEAT',          price: 5000, kind: 'tm' },
	tmwildcharge:    { name: 'TM WILD CHARGE',       price: 5000, kind: 'tm' },
	tmgigaimpact:    { name: 'TM GIGA IMPACT',       price: 7500, kind: 'tm' },
	tmround:         { name: 'TM ROUND',             price: 2000, kind: 'tm' },
	tmincinerate:    { name: 'TM INCINERATE',        price: 2000, kind: 'tm' },
	tmswagger:       { name: 'TM SWAGGER',           price: 1500, kind: 'tm' },
	tmquash:         { name: 'TM QUASH',             price: 2000, kind: 'tm' },
	tmroar:          { name: 'TM ROAR',              price: 1500, kind: 'tm' },
	tmsmackdown:     { name: 'TM SMACK DOWN',        price: 2000, kind: 'tm' },
	tmsludgewave:    { name: 'TM SLUDGE WAVE',       price: 3000, kind: 'tm' },
	tmsteelwing:     { name: 'TM STEEL WING',        price: 2500, kind: 'tm' },
	// GALAR: what its gym leaders give and its machine shops sell
	tmacrobatics: { name: 'TM ACROBATICS', price: 2000, kind: 'tm' }, tmauroraveil: { name: 'TM AURORA VEIL', price: 2500, kind: 'tm' }, tmavalanche: { name: 'TM AVALANCHE', price: 3000, kind: 'tm' },
	tmbreakingswipe: { name: 'TM BREAKING SWIPE', price: 3000, kind: 'tm' }, tmbrine: { name: 'TM BRINE', price: 3000, kind: 'tm' }, tmbulletseed: { name: 'TM BULLET SEED', price: 2000, kind: 'tm' },
	tmcharm: { name: 'TM CHARM', price: 2500, kind: 'tm' }, tmdive: { name: 'TM DIVE', price: 3000, kind: 'tm' }, tmdrainingkiss: { name: 'TM DRAINING KISS', price: 2000, kind: 'tm' },
	tmdrainpunch: { name: 'TM DRAIN PUNCH', price: 3000, kind: 'tm' }, tmechoedvoice: { name: 'TM ECHOED VOICE', price: 2000, kind: 'tm' }, tmfaketears: { name: 'TM FAKE TEARS', price: 2500, kind: 'tm' },
	tmfalseswipe: { name: 'TM FALSE SWIPE', price: 2000, kind: 'tm' }, tmfirefang: { name: 'TM FIRE FANG', price: 3000, kind: 'tm' }, tmfirepunch: { name: 'TM FIRE PUNCH', price: 3000, kind: 'tm' },
	tmfirespin: { name: 'TM FIRE SPIN', price: 2000, kind: 'tm' }, tmfly: { name: 'TM FLY', price: 3000, kind: 'tm' }, tmfocusenergy: { name: 'TM FOCUS ENERGY', price: 2500, kind: 'tm' },
	tmgrassknot: { name: 'TM GRASS KNOT', price: 2500, kind: 'tm' }, tmhelpinghand: { name: 'TM HELPING HAND', price: 2500, kind: 'tm' }, tmhex: { name: 'TM HEX', price: 3000, kind: 'tm' },
	tmicefang: { name: 'TM ICE FANG', price: 3000, kind: 'tm' }, tmicepunch: { name: 'TM ICE PUNCH', price: 3000, kind: 'tm' }, tmicywind: { name: 'TM ICY WIND', price: 2000, kind: 'tm' },
	tmironhead: { name: 'TM IRON HEAD', price: 3000, kind: 'tm' }, tmlowsweep: { name: 'TM LOW SWEEP', price: 3000, kind: 'tm' }, tmmagicalleaf: { name: 'TM MAGICAL LEAF', price: 3000, kind: 'tm' },
	tmmegakick: { name: 'TM MEGA KICK', price: 5000, kind: 'tm' }, tmmegapunch: { name: 'TM MEGA PUNCH', price: 3000, kind: 'tm' }, tmmistyexplosion: { name: 'TM MISTY EXPLOSION', price: 5000, kind: 'tm' },
	tmplayrough: { name: 'TM PLAY ROUGH', price: 3000, kind: 'tm' }, tmrevenge: { name: 'TM REVENGE', price: 3000, kind: 'tm' }, tmrockblast: { name: 'TM ROCK BLAST', price: 2000, kind: 'tm' },
	tmrocktomb: { name: 'TM ROCK TOMB', price: 3000, kind: 'tm' }, tmscreech: { name: 'TM SCREECH', price: 2500, kind: 'tm' }, tmsnarl: { name: 'TM SNARL', price: 2000, kind: 'tm' },
	tmsolarblade: { name: 'TM SOLAR BLADE', price: 5000, kind: 'tm' }, tmsuckerpunch: { name: 'TM SUCKER PUNCH', price: 3000, kind: 'tm' }, tmswift: { name: 'TM SWIFT', price: 3000, kind: 'tm' },
	tmthief: { name: 'TM THIEF', price: 3000, kind: 'tm' }, tmthunderfang: { name: 'TM THUNDER FANG', price: 3000, kind: 'tm' }, tmthunderpunch: { name: 'TM THUNDER PUNCH', price: 3000, kind: 'tm' },
	tmtorment: { name: 'TM TORMENT', price: 2500, kind: 'tm' }, tmtrickroom: { name: 'TM TRICK ROOM', price: 2500, kind: 'tm' }, tmvenomdrench: { name: 'TM VENOM DRENCH', price: 2500, kind: 'tm' },
	tmwhirlpool: { name: 'TM WHIRLPOOL', price: 2000, kind: 'tm' }, tmworkup: { name: 'TM WORK UP', price: 2500, kind: 'tm' },
	tmexplosion:     { name: 'TM EXPLOSION',         price: 5000, kind: 'tm' },
	tmretaliate:     { name: 'TM RETALIATE',         price: 2500, kind: 'tm' },
	tmvoltswitch:    { name: 'TM VOLT SWITCH',       price: 2500, kind: 'tm' },
	tmdreameater:    { name: 'TM DREAM EATER',       price: 3000, kind: 'tm' },
	// ALOLA's machine shop in KONIKONI
	tmvenoshock: { name: 'TM VENOSHOCK', price: 3000, kind: 'tm' }, tmdoubleteam: { name: 'TM DOUBLE TEAM', price: 3000, kind: 'tm' }, tmlowsweep: { name: 'TM LOW SWEEP', price: 3000, kind: 'tm' },
	tmshadowclaw: { name: 'TM SHADOW CLAW', price: 3000, kind: 'tm' }, tmdragontail: { name: 'TM DRAGON TAIL', price: 3000, kind: 'tm' },
};

// Evolutions an item brings with it (`evolves: { species: target }`), laid over the species data when a battle
// loads it. Only added, never replaced: the LINKING CORD still works on KARRABLAST and SHELMET.
export function addItemEvos(data) {
	for (const [param, it] of Object.entries(ITEMS)) for (const [from, target] of Object.entries(it.evolves || {})) {
		if (!data?.species?.[from] || !data.species[target]) continue;
		const ext = (data.extra ||= {})[from] ||= {};
		if (!(ext.evos ||= []).some(e => e.type === 'item' && e.param === param)) ext.evos.push({ type: 'item', param, target });
	}
	return data;
}

// MEGA EVOLUTION (mega.js): the KEY STONE (the 8th gym leader hands it over,
// ow_mega.js), a MEGA STONE per Mega (held; battle.js reads `megaStone` — sold at
// the League counters to that region's champion) and the Primal ORBS (held;
// `primalOrb` — the old couple atop MT. PYRE). Only an enabled wave is defined
// (mega.js MEGA_WAVE2_ENABLED gates the Legends Z-A / Mega Dimension stones).
ITEMS[KEY_STONE] = { name: 'KEY STONE', price: 0, kind: 'key' };
for (const id of ENABLED_STONES) ITEMS[id] = { name: MEGA_STONES[id].name, price: MEGA_STONE_PRICE, kind: 'held', held: { megaStone: true } };
for (const [id, o] of Object.entries(PRIMAL_ORBS)) ITEMS[id] = { name: o.name, price: 0, kind: 'held', held: { primalOrb: true } };

// display names for arbitrary picked-up item ids (TMs, berries, key items...)
const NAMES_KEY = 'magepunk_itemnames_v1';
export function registerName(id, name) {
	if (ITEMS[id]) return;
	const names = safeLoad(NAMES_KEY, {});
	if (names && typeof names === 'object' && !names[id]) {
		names[id] = name;
		safeSave(NAMES_KEY, names);
	}
}
// Ids arrive from the decomp already squashed (ITEM_ELIXER -> "elixer"), so the
// old uppercase fallback showed the long tail of un-defined pickups as one run-on
// word: "TMSTEELWING", "BIGMUSHROOM". Split the shapes we can recognise — TM/HM
// discs carry their move name, and a trailing known noun ("ball", "berry",
// "fossil"…) is worth breaking off — so an undefined item still reads.
const TAIL_WORDS = ['ball', 'berry', 'fossil', 'stone', 'scale', 'powder', 'root',
	'heal', 'potion', 'restore', 'candy', 'juice', 'milk', 'water', 'pearl', 'dust',
	'piece', 'mushroom', 'shell', 'salt', 'key', 'card', 'pass', 'ticket', 'bike',
	'flute', 'mail', 'wing', 'bell', 'scope', 'coat', 'band', 'claw', 'bow'];
// main.js hands us a move lookup once the battle data is in, so a TM can be
// named after the move it actually teaches ("TM STEEL WING") rather than the
// run-together id.
let moveNamer = null;
export function setMoveNamer(fn) { moveNamer = fn; }
function prettify(id) {
	let s = String(id);
	const tm = /^(tm|hm)(\d*)([a-z].*)?$/.exec(s);
	if (tm) {
		const move = moveNamer?.(s);
		return (tm[1] + (tm[2] || '') + ' ' + (move || tm[3] || '')).trim().toUpperCase();
	}
	for (const w of TAIL_WORDS) {
		if (s.length > w.length + 2 && s.endsWith(w)) { s = s.slice(0, -w.length) + ' ' + w; break; }
	}
	return s.toUpperCase();
}
export function nameOf(id) {
	if (ITEMS[id]) return ITEMS[id].name;
	const names = safeLoad(NAMES_KEY, {});
	if (names && names[id]) return names[id];
	return prettify(id);
}
export const SHOP_STOCK = ['pokeball', 'greatball', 'ultraball', 'potion', 'superpotion',
	'hyperpotion', 'ether', 'revive',
	// status cures — defined and working, but stocked nowhere, so Koga's Toxic had no
	// answer short of a $500 LUM BERRY (every original Mart from Pewter on sells them)
	'antidote', 'parlyzheal', 'awakening', 'burnheal', 'iceheal', 'fullheal',
	'oldrod', 'goodrod', 'superrod', 'vsseeker',
	'firestone', 'waterstone', 'thunderstone', 'leafstone', 'moonstone', 'sunstone',
	'shinystone', 'duskstone', 'dawnstone', 'icestone', 'linkingcord',
	'oranberry', 'sitrusberry', 'lumberry', 'leftovers', 'everstone', 'destinyknot',
	'choiceband', 'choicespecs', 'choicescarf', 'lifeorb', 'focussash', 'quickclaw',
	'kingsrock', 'rockyhelmet', 'shellbell', 'scopelens', 'charcoal', 'mysticwater', 'magnet', 'miracleseed',
	// these three had working prices but were stocked nowhere, so the only one a
	// player could ever hold was the SMOKE BALL on a traded DODRIO
	'focusband', 'soothebell', 'smokeball',
	'assaultvest', 'eviolite', 'heavydutyboots', 'weaknesspolicy',
	'hpup', 'protein', 'iron', 'calcium', 'zinc', 'carbos',
	'adamantmint', 'modestmint', 'jollymint', 'timidmint', 'carefulmint', 'abilitycapsule',
	'galaricacuff', 'galaricawreath', 'tartapple', 'sweetapple', 'syrupyapple', 'crackedpot',
	'chippedpot', 'auspiciousarmor', 'maliciousarmor', 'unremarkableteacup', 'masterpieceteacup', 'metalalloy',
	// TMs (reusable — buy once, teach the whole party)
	'tmthunderbolt', 'tmflamethrower', 'tmicebeam', 'tmenergyball', 'tmsludgebomb', 'tmpsychic',
	'tmshadowball', 'tmdazzlinggleam', 'tmdragonclaw', 'tmearthquake', 'tmrockslide', 'tmbrickbreak',
	'tmxscissor', 'tmaerialace', 'tmflashcannon', 'tmdarkpulse', 'tmwaterpulse', 'tmthunderwave',
	'tmwillowisp', 'tmtoxic', 'tmprotect', 'tmsubstitute', 'tmswordsdance', 'tmcalmmind',
	'tmnastyplot', 'tmbulkup', 'tmroost', 'tmstealthrock'];
// held items a wild mon might be carrying (15% roll)
export const WILD_HELD = ['oranberry', 'sitrusberry', 'lumberry', 'chestoberry', 'pechaberry', 'leppaberry',
	'cheriberry', 'persimberry', 'leftovers', 'quickclaw', 'kingsrock'];

export function getMoney() {
	const v = parseInt(localStorage.getItem(MONEY_KEY), 10);
	if (isNaN(v)) {
		safeSaveStr(MONEY_KEY, STARTING_MONEY);
		return STARTING_MONEY;
	}
	return v;
}
/** The purse as the trade journal reads and writes it (ow_tradelog.js). */
export const getPurse = () => ({ money: getMoney(), coins: getCoins() });
export function setPurse(p) { if (p && Number.isFinite(+p.money) && +p.money !== getMoney()) safeSaveStr(MONEY_KEY, Math.max(0, Math.floor(+p.money))); if (p && Number.isFinite(+p.coins) && +p.coins !== getCoins()) safeSaveStr(COIN_KEY, Math.max(0, Math.floor(+p.coins))); }
export function earn(amount) {
	safeSaveStr(MONEY_KEY, getMoney() + amount);
}
export function spend(amount) {
	const m = getMoney();
	if (m < amount) return false;
	safeSaveStr(MONEY_KEY, m - amount);
	return true;
}

// ---------- COINS (the Game Corner currency, kept in the COIN CASE) ----------
// A separate bank from money on purpose: coins are won at Voltorb Flip or
// bought at the counter, and only the prize corner takes them.
const COIN_KEY = 'magepunk_coins_v1';
export const COIN_CAP = 9999;   // the gen-3 COIN CASE limit
export function getCoins() {
	const v = parseInt(localStorage.getItem(COIN_KEY), 10);
	return isNaN(v) ? 0 : v;
}
export function addCoins(amount) {
	// (winnings stop at the cap; a balance already above it, which only a trade can bring, is never cut down)
	const c = Math.max(getCoins(), Math.min(COIN_CAP, getCoins() + Math.max(0, amount | 0)));
	safeSaveStr(COIN_KEY, c);
	return c;
}
export function spendCoins(amount) {
	const c = getCoins();
	if (c < amount) return false;
	safeSaveStr(COIN_KEY, c - amount);
	return true;
}

export function getBag() {
	const b = safeLoad(BAG_KEY, null);
	if (b && typeof b === 'object' && !Array.isArray(b)) return b;
	const fresh = { pokeball: 5, potion: 3 }; // starter kit
	safeSave(BAG_KEY, fresh);
	return fresh;
}
export function count(itemId) { return getBag()[itemId] || 0; }
export function addItem(itemId, n = 1) {
	const b = getBag();
	b[itemId] = (b[itemId] || 0) + n;
	safeSave(BAG_KEY, b);
}
export function consume(itemId) {
	const b = getBag();
	if (!b[itemId]) return false;
	b[itemId]--;
	if (b[itemId] <= 0) delete b[itemId];
	safeSave(BAG_KEY, b);
	return true;
}
export function buy(itemId) {
	const item = ITEMS[itemId];
	if (!item || !spend(item.price)) return false;
	addItem(itemId);
	return true;
}
