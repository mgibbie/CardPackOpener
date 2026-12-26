// pokespire/js/campaigns.js — THE CANON REGIONS' STORY CAMPAIGNS (Plans/POKESPIRE_PLAN.md, stage 4; owner, 2026-12-13:
// "regional story campaigns for each canon pokemon region that limits the scope of possible enemies to only pokemon from
// that region"). Each is 8 shorter maps, one per Gym in the region's own order, then its League; the canon Gym Leaders,
// Elite Four and Champion with their types, plus the rival and the villain team as elite fights on the way. Losing
// ends a campaign, as it does a run.
//
// Alola's trial captains and kahunas stand in its Gyms' places; Galar's Champion Cup finalists stand in its Elite Four's.
//
// THE TEAMS HERE ARE THOSE OF RUNS BEGUN BEFORE RULES 32, and must not change: such a run (or a replay of one) still meets
// them. In them every Pokemon is from the region (by its National Dex number, plus that region's own forms), so a leader
// whose canon ace is from another has one of this region's instead (Falkner: Noctowl, not Pidgeotto). From rules 32 the
// owner asked for the real teams and the real places ("We want to make it realistic", 2026-12-26): those are in realmap.js.
//
// team: [ace, ...partners] (species ids in pokespire/js/species.js); the first is the ace.

/** The National Dex numbers each region's own Pokemon have, and its regional forms' suffix. */
export const DEX = {
	kanto: [1, 151], johto: [152, 251], hoenn: [252, 386], sinnoh: [387, 493], unova: [494, 649],
	kalos: [650, 721], alola: [722, 809], galar: [810, 898], paldea: [906, 1025],
};
export const FORMS = { alola: '_alola', galar: '_galar', sinnoh: '_hisui', paldea: '_paldea' };

const G = (name, type, town, ...team) => ({ name, type, town, team });
const P = (name, type, ...team) => ({ name, type, team });

export const CAMPAIGNS = {
	kanto: {
		name: 'Kanto', starters: ['bulbasaur', 'charmander', 'squirtle'],
		gyms: [G('Brock', 'Rock', 'Pewter City', 'onix', 'geodude'), G('Misty', 'Water', 'Cerulean City', 'starmie', 'staryu'),
			G('Lt. Surge', 'Electric', 'Vermilion City', 'raichu', 'magnemite'), G('Erika', 'Grass', 'Celadon City', 'vileplume', 'victreebel'),
			G('Koga', 'Poison', 'Fuchsia City', 'weezing', 'muk'), G('Sabrina', 'Psychic', 'Saffron City', 'alakazam', 'mrmime'),
			G('Blaine', 'Fire', 'Cinnabar Island', 'arcanine', 'rapidash'), G('Giovanni', 'Ground', 'Viridian City', 'rhydon', 'nidoking')],
		e4: [P('Lorelei', 'Ice', 'lapras', 'cloyster'), P('Bruno', 'Fighting', 'machamp', 'hitmonlee'), P('Agatha', 'Ghost', 'gengar', 'arbok'), P('Lance', 'Dragon', 'dragonite', 'aerodactyl')],
		champion: P('Blue', 'Normal', 'pidgeot', 'alakazam', 'gyarados'),
		rival: { name: 'Blue', team: ['pidgeotto', 'rattata', 'abra'] },
		villain: { name: 'Team Rocket', grunts: ['rattata', 'zubat', 'koffing', 'ekans'], boss: P('Giovanni', 'Ground', 'persian', 'nidoqueen') },
	},
	johto: {
		name: 'Johto', starters: ['chikorita', 'cyndaquil', 'totodile'],
		gyms: [G('Falkner', 'Flying', 'Violet City', 'noctowl', 'hoothoot'), G('Bugsy', 'Bug', 'Azalea Town', 'scizor', 'ledian'),
			G('Whitney', 'Normal', 'Goldenrod City', 'miltank', 'girafarig'), G('Morty', 'Ghost', 'Ecruteak City', 'misdreavus', 'misdreavus'),
			G('Chuck', 'Fighting', 'Cianwood City', 'hitmontop', 'heracross'), G('Jasmine', 'Steel', 'Olivine City', 'steelix', 'skarmory'),
			G('Pryce', 'Ice', 'Mahogany Town', 'piloswine', 'delibird'), G('Clair', 'Dragon', 'Blackthorn City', 'kingdra', 'ampharos')],
		e4: [P('Will', 'Psychic', 'xatu', 'girafarig'), P('Koga', 'Poison', 'crobat', 'ariados'), P('Bruno', 'Fighting', 'hitmontop', 'heracross'), P('Karen', 'Dark', 'houndoom', 'umbreon')],
		champion: P('Lance', 'Dragon', 'kingdra', 'tyranitar', 'skarmory'),
		rival: { name: 'Silver', team: ['sneasel', 'murkrow'] },
		villain: { name: 'Team Rocket', grunts: ['houndour', 'murkrow', 'wooper'], boss: P('Archer', 'Dark', 'houndoom', 'murkrow') },
	},
	hoenn: {
		name: 'Hoenn', starters: ['treecko', 'torchic', 'mudkip'],
		gyms: [G('Roxanne', 'Rock', 'Rustboro City', 'nosepass', 'aron'), G('Brawly', 'Fighting', 'Dewford Town', 'hariyama', 'meditite'),
			G('Wattson', 'Electric', 'Mauville City', 'manectric', 'plusle'), G('Flannery', 'Fire', 'Lavaridge Town', 'torkoal', 'camerupt'),
			G('Norman', 'Normal', 'Petalburg City', 'slaking', 'vigoroth'), G('Winona', 'Flying', 'Fortree City', 'altaria', 'swellow'),
			G('Tate & Liza', 'Psychic', 'Mossdeep City', 'solrock', 'lunatone'), G('Wallace', 'Water', 'Sootopolis City', 'milotic', 'whiscash')],
		e4: [P('Sidney', 'Dark', 'absol', 'shiftry'), P('Phoebe', 'Ghost', 'dusclops', 'banette'), P('Glacia', 'Ice', 'walrein', 'glalie'), P('Drake', 'Dragon', 'salamence', 'flygon')],
		champion: P('Steven', 'Steel', 'metagross', 'aggron', 'cradily'),
		rival: { name: 'May', team: ['wingull', 'zigzagoon'] },
		villain: { name: 'Team Aqua', grunts: ['poochyena', 'carvanha'], boss: P('Archie', 'Water', 'sharpedo', 'mightyena') },
	},
	sinnoh: {
		name: 'Sinnoh', starters: ['turtwig', 'chimchar', 'piplup'],
		gyms: [G('Roark', 'Rock', 'Oreburgh City', 'cranidos', 'shieldon'), G('Gardenia', 'Grass', 'Eterna City', 'roserade', 'cherrim'),
			G('Maylene', 'Fighting', 'Veilstone City', 'lucario', 'toxicroak'), G('Crasher Wake', 'Water', 'Pastoria City', 'floatzel', 'gastrodon'),
			G('Fantina', 'Ghost', 'Hearthome City', 'mismagius', 'drifblim'), G('Byron', 'Steel', 'Canalave City', 'bastiodon', 'bronzong'),
			G('Candice', 'Ice', 'Snowpoint City', 'abomasnow', 'froslass'), G('Volkner', 'Electric', 'Sunyshore City', 'luxray', 'electivire')],
		e4: [P('Aaron', 'Bug', 'yanmega', 'vespiquen'), P('Bertha', 'Ground', 'hippowdon', 'gliscor'), P('Flint', 'Fire', 'infernape', 'magmortar'), P('Lucian', 'Psychic', 'bronzong', 'gallade')],
		champion: P('Cynthia', 'Dragon', 'garchomp', 'spiritomb', 'lucario'),
		rival: { name: 'Barry', team: ['staravia', 'buizel'] },
		villain: { name: 'Team Galactic', grunts: ['stunky', 'glameow', 'croagunk'], boss: P('Cyrus', 'Dark', 'weavile', 'honchkrow') },
	},
	unova: {
		name: 'Unova', starters: ['snivy', 'tepig', 'oshawott'],
		gyms: [G('Cilan', 'Grass', 'Striaton City', 'simisage', 'maractus'), G('Lenora', 'Normal', 'Nacrene City', 'watchog', 'stoutland'),
			G('Burgh', 'Bug', 'Castelia City', 'leavanny', 'crustle'), G('Elesa', 'Electric', 'Nimbasa City', 'zebstrika', 'emolga'),
			G('Clay', 'Ground', 'Driftveil City', 'excadrill', 'krookodile'), G('Skyla', 'Flying', 'Mistralton City', 'swanna', 'unfezant'),
			G('Brycen', 'Ice', 'Icirrus City', 'beartic', 'cryogonal'), G('Drayden', 'Dragon', 'Opelucid City', 'haxorus', 'druddigon')],
		e4: [P('Shauntal', 'Ghost', 'chandelure', 'cofagrigus'), P('Marshal', 'Fighting', 'conkeldurr', 'throh'), P('Grimsley', 'Dark', 'bisharp', 'liepard'), P('Caitlin', 'Psychic', 'gothitelle', 'reuniclus')],
		champion: P('Alder', 'Bug', 'volcarona', 'bouffalant', 'escavalier'),
		rival: { name: 'Cheren', team: ['lillipup', 'purrloin'] },
		villain: { name: 'Team Plasma', grunts: ['patrat', 'purrloin', 'trubbish'], boss: P('Ghetsis', 'Dark', 'hydreigon', 'seismitoad') },
	},
	kalos: {
		name: 'Kalos', starters: ['chespin', 'fennekin', 'froakie'],
		gyms: [G('Viola', 'Bug', 'Santalune City', 'vivillon', 'spewpa'), G('Grant', 'Rock', 'Cyllage City', 'tyrunt', 'amaura'),
			G('Korrina', 'Fighting', 'Shalour City', 'hawlucha', 'pancham'), G('Ramos', 'Grass', 'Coumarine City', 'gogoat', 'skiddo'),
			G('Clemont', 'Electric', 'Lumiose City', 'heliolisk', 'dedenne'), G('Valerie', 'Fairy', 'Laverre City', 'sylveon', 'aromatisse'),
			G('Olympia', 'Psychic', 'Anistar City', 'meowstic', 'espurr'), G('Wulfric', 'Ice', 'Snowbelle City', 'avalugg', 'bergmite')],
		e4: [P('Malva', 'Fire', 'pyroar', 'talonflame'), P('Siebold', 'Water', 'clawitzer', 'barbaracle'), P('Wikstrom', 'Steel', 'aegislash', 'klefki'), P('Drasna', 'Dragon', 'goodra', 'dragalge')],
		champion: P('Diantha', 'Fairy', 'gourgeist', 'tyrantrum', 'aurorus'),
		rival: { name: 'Shauna', team: ['fletchling', 'bunnelby'] },
		villain: { name: 'Team Flare', grunts: ['litleo', 'inkay', 'scatterbug'], boss: P('Lysandre', 'Fire', 'pyroar', 'malamar') },
	},
	alola: {
		name: 'Alola', starters: ['rowlet', 'litten', 'popplio'],
		gyms: [G('Ilima', 'Normal', 'Verdant Cavern', 'gumshoos', 'yungoos'), G('Hala', 'Fighting', 'Iki Town', 'crabominable', 'crabrawler'),
			G('Lana', 'Water', 'Brooklet Hill', 'araquanid', 'wishiwashi'), G('Kiawe', 'Fire', 'Wela Volcano Park', 'marowak_alola', 'salazzle'),
			G('Mallow', 'Grass', 'Lush Jungle', 'lurantis', 'shiinotic'), G('Olivia', 'Rock', 'Konikoni City', 'lycanroc', 'golem_alola'),
			G('Sophocles', 'Electric', 'Hokulani Observatory', 'vikavolt', 'togedemaru'), G('Acerola', 'Ghost', 'Thrifty Megamart', 'palossand', 'mimikyu')],
		e4: [P('Hala', 'Fighting', 'crabominable', 'bewear'), P('Olivia', 'Rock', 'lycanroc', 'minior'), P('Acerola', 'Ghost', 'palossand', 'dhelmise'), P('Kahili', 'Flying', 'toucannon', 'oricorio')],
		champion: P('Kukui', 'Rock', 'lycanroc', 'ninetales_alola', 'incineroar'),
		rival: { name: 'Hau', team: ['pikipek', 'raichu_alola'] },
		villain: { name: 'Team Skull', grunts: ['salandit', 'yungoos', 'mareanie'], boss: P('Guzma', 'Bug', 'golisopod', 'toxapex') },
	},
	galar: {
		name: 'Galar', starters: ['grookey', 'scorbunny', 'sobble'],
		gyms: [G('Milo', 'Grass', 'Turffield', 'eldegoss', 'gossifleur'), G('Nessa', 'Water', 'Hulbury', 'drednaw', 'barraskewda'),
			G('Kabu', 'Fire', 'Motostoke', 'centiskorch', 'sizzlipede'), G('Bea', 'Fighting', 'Stow-on-Side', 'sirfetchd', 'grapploct'),
			G('Opal', 'Fairy', 'Ballonlea', 'alcremie', 'mrmime_galar'), G('Melony', 'Ice', 'Circhester', 'frosmoth', 'eiscue'),
			G('Piers', 'Dark', 'Spikemuth', 'obstagoon', 'thievul'), G('Raihan', 'Dragon', 'Hammerlocke', 'duraludon', 'flapple')],
		e4: [P('Marnie', 'Dark', 'grimmsnarl', 'morpeko'), P('Bede', 'Fairy', 'hatterene', 'rapidash_galar'), P('Gordie', 'Rock', 'coalossal', 'stonjourner'), P('Allister', 'Ghost', 'polteageist', 'cursola')],
		champion: P('Leon', 'Dragon', 'dragapult', 'cinderace', 'corviknight'),
		rival: { name: 'Hop', team: ['wooloo', 'rookidee'] },
		villain: { name: 'Macro Cosmos', grunts: ['nickit', 'impidimp', 'rolycoly'], boss: P('Chairman Rose', 'Steel', 'copperajah', 'perrserker') },
	},
	paldea: {
		name: 'Paldea', starters: ['sprigatito', 'fuecoco', 'quaxly'],
		gyms: [G('Katy', 'Bug', 'Cortondo', 'lokix', 'nymble'), G('Brassius', 'Grass', 'Artazon', 'arboliva', 'smoliv'),
			G('Iono', 'Electric', 'Levincia', 'bellibolt', 'kilowattrel'), G('Kofu', 'Water', 'Cascarrafa', 'veluza', 'wugtrio'),
			G('Larry', 'Normal', 'Medali', 'dudunsparce', 'oinkologne'), G('Ryme', 'Ghost', 'Montenevera', 'houndstone', 'greavard'),
			G('Tulip', 'Psychic', 'Alfornada', 'espathra', 'farigiraf'), G('Grusha', 'Ice', 'Glaseado Mountain', 'cetitan', 'arctibax')],
		e4: [P('Rika', 'Ground', 'clodsire', 'toedscruel'), P('Poppy', 'Steel', 'tinkaton', 'orthworm'), P('Larry', 'Flying', 'flamigo', 'bombirdier'), P('Hassel', 'Dragon', 'baxcalibur', 'tatsugiri')],
		champion: P('Geeta', 'Rock', 'kingambit', 'glimmora', 'garganacl'),
		rival: { name: 'Nemona', team: ['pawmi', 'lechonk'] },
		villain: { name: 'Team Star', grunts: ['shroodle', 'varoom', 'tandemaus'], boss: P('Penny', 'Dark', 'revavroom', 'grafaiai') },
	},
};

/** The order the regions are listed in. */
export const CAMPAIGN_IDS = Object.keys(CAMPAIGNS);

/**
 * Where on each of a campaign's 8 maps the story's elite fights stand (one floor that every path crosses): the rival on
 * maps 2, 4 and 7, the villain team's grunts on maps 3 and 5, and its boss on map 6.
 */
export const STORY = [null, 'rival', 'villain', 'rival', 'villain', 'boss', 'rival', null];

/** Each region's badges, in its Gyms' order (Alola's trials give Z-Crystals). The run names its badge relics by these. */
export const BADGES = {
	kanto: ['Boulder', 'Cascade', 'Thunder', 'Rainbow', 'Soul', 'Marsh', 'Volcano', 'Earth'].map((b) => b + ' Badge'),
	johto: ['Zephyr', 'Hive', 'Plain', 'Fog', 'Storm', 'Mineral', 'Glacier', 'Rising'].map((b) => b + ' Badge'),
	hoenn: ['Stone', 'Knuckle', 'Dynamo', 'Heat', 'Balance', 'Feather', 'Mind', 'Rain'].map((b) => b + ' Badge'),
	sinnoh: ['Coal', 'Forest', 'Cobble', 'Fen', 'Relic', 'Mine', 'Icicle', 'Beacon'].map((b) => b + ' Badge'),
	unova: ['Trio', 'Basic', 'Insect', 'Bolt', 'Quake', 'Jet', 'Freeze', 'Legend'].map((b) => b + ' Badge'),
	kalos: ['Bug', 'Cliff', 'Rumble', 'Plant', 'Voltage', 'Fairy', 'Psychic', 'Iceberg'].map((b) => b + ' Badge'),
	alola: ['Normalium Z', 'Fightinium Z', 'Waterium Z', 'Firium Z', 'Grassium Z', 'Rockium Z', 'Electrium Z', 'Ghostium Z'],
	galar: ['Grass', 'Water', 'Fire', 'Fighting', 'Fairy', 'Ice', 'Dark', 'Dragon'].map((b) => b + ' Badge'),
	paldea: ['Bug', 'Grass', 'Electric', 'Water', 'Normal', 'Ghost', 'Psychic', 'Ice'].map((b) => b + ' Badge'),
};
