// tools/b333ps_landmarks.mjs — the landmarks and monuments of the three regions: where each really is, and which model
// it is (b333ps/js/landmarks.js). (Owner, 2026-12-07: "look up all the landmarks & monuments in these areas so you can
// model them correctly".) The road tool (b333ps_roads.mjs) writes these into each region's map.
//
// Every place was looked up (2026-12-07): coordinates from OpenStreetMap and the National Register's lists, what it
// looks like from the state's preservation surveys, Wikipedia and the places' own pages. What each fact rests on, and
// what could not be confirmed, is in Plans/B333PS_LANDMARKS.md.
//
//   MODEL[region][name] = what to add to a landmark the road tool already had (its model, mostly)
//   MORE[region] = [[name, latitude, longitude, kind, { m, face?, prop?, along?, beside? }], ...]
//       m        its model            face   the way its front really faces, a compass bearing (else: its nearest street)
//       prop     nothing can hit it, and it stands exactly where it is (in the river, over a road)
//       along    a prop that lies along its road (a bridge's truss)     beside   a prop beside its road, that many metres off
// kind: 'land' a building · 'church' · 'monument' (a statue, a column, a fountain) · 'bridge' · 'works' (tanks, masts, stacks)
export const MODEL = {
	pawtucket: {
		'Slater Mill': { m: 'slatermill' }, 'City Hall': { m: 'pawtcityhall', face: 270 }, 'The Library': { m: 'sayleslibrary' }, 'McCoy Stadium (the old site)': { m: 'schoolworks' }, 'Memorial Hospital': { m: 'memorialhospital' },
		'Pawtucket/Central Falls Station': { m: 'pawtstation' }, 'The Armory': { m: 'pawtarmory' }, 'Tolman High': { m: 'tolman' }, 'Shea High': { m: 'shea' }, 'St. Raphael Academy': { m: 'straphael' },
	},
	providence: {
		'The State House': { m: 'statehouse', face: 185 }, 'City Hall': { m: 'pvdcityhall', face: 46 }, 'The Superman Building': { m: 'superman', face: 315 }, 'Providence Station': { m: 'pvdstation' }, 'The Mall': { m: 'pvdplace' },
		'Brown University': { m: 'universityhall', face: 270 }, 'RISD Museum': { m: 'risdmuseum' }, 'Rhode Island Hospital': { m: 'rihospital' }, 'The Big Blue Bug': { m: 'bigbluebug' }, 'The Arch on Federal Hill': { m: 'pigna', prop: 1, along: 1 },
		'Classical High': { m: 'classicalhigh' }, 'Hope High': { m: 'hopehigh' }, 'The Convention Center': { m: 'conventioncenter' },
	},
	eastprov: { 'City Hall': { m: 'epcityhall' }, 'East Providence High': { m: 'ephs' }, 'Pierce Field': { m: 'piercefield' }, 'Weaver Library': { m: 'weaverlibrary' } },
};
export const MORE = {
	pawtucket: [
		['Wilkinson Mill', 41.87755, -71.38290, 'land', { m: 'wilkinson' }],
		['The Sylvanus Brown House', 41.87790, -71.38270, 'land', { m: 'sylvanus' }],
		['The old Post Office', 41.87830, -71.38460, 'land', { m: 'oldpostoffice' }],
		['The Division Street Bridge', 41.87264, -71.38451, 'bridge', { m: 'divisionbridge', prop: 1, along: 1 }],
		['The Pawtucket River Bridge', 41.87336, -71.38446, 'bridge', { m: 'riverbridge', prop: 1, along: 1 }],
		['The Times Building', 41.87944, -71.38533, 'land', { m: 'pawttimes' }],
		['The Elks Lodge', 41.87966, -71.38538, 'land', { m: 'elkslodge' }],
		['The Gately Building', 41.87797, -71.38746, 'land', { m: 'gately' }],
		['The old railway station', 41.88230, -71.38620, 'land', { m: 'oldstation' }],
		['The Fogarty tower', 41.88073, -71.38250, 'land', { m: 'fogarty' }],
		['Liberty Arming the Patriot', 41.87698, -71.38697, 'monument', { m: 'libertyarming' }],
		['The Collyer Monument', 41.87520, -71.39235, 'monument', { m: 'collyer' }],
		['Pawtucket Congregational Church', 41.87667, -71.38095, 'church', { m: 'pawtcongregational', face: 270 }],
		['St. John the Baptist Church', 41.87273, -71.39695, 'church', { m: 'stjeanbaptiste' }],
		["St. Mary's Church", 41.87218, -71.38915, 'church', { m: 'stmaryspawt' }],
		["St. Paul's Church", 41.87598, -71.38657, 'church', { m: 'stpaulspawt' }],
		['Park Place Congregational Church', 41.87646, -71.38753, 'church', { m: 'parkplacechurch', face: 90 }],
		['The Church of the Assumption', 41.87664, -71.37752, 'church', { m: 'assumptionchurch' }],
		['The Hope Webbing mill', 41.86300, -71.40061, 'land', { m: 'hopewebbing' }],
		['The Jenckes Spinning mills', 41.87868, -71.39310, 'land', { m: 'jenckes' }],
		['The Bridge Mill power station', 41.87605, -71.38410, 'land', { m: 'bridgemill' }],
		['Cogswell Tower', 41.88786, -71.38906, 'monument', { m: 'cogswelltower' }],
		['The stadium at Tidewater Landing', 41.86929, -71.38295, 'land', { m: 'tidewaterstadium' }],
		['The Apex pyramid', 41.8752, -71.3817, 'land', { m: 'apexstore' }] /* approximate: the lot between Main Street and I-95 */,
		['Fire Station No. 4', 41.88634, -71.37571, 'land', { m: 'firestation4' }],
		['The castle gas station', 41.86861, -71.39889, 'land', { m: 'castlestation' }],
		['The stepped tower on Pawtucket Avenue', 41.86917, -71.38917, 'land', { m: 'steppedtower' }],
		['The Pitcher-Goff House', 41.87694, -71.38028, 'land', { m: 'pitchergoff' }],
	],
	providence: [
		// downtown and Kennedy Plaza
		["The Soldiers' and Sailors' Monument", 41.82444, -71.41234, 'monument', { m: 'soldierssailors' }],
		['General Burnside', 41.82583, -71.41172, 'monument', { m: 'burnside' }],
		['The Bajnotti Fountain', 41.82552, -71.41214, 'monument', { m: 'bajnotti' }],
		['The Hiker', 41.82520, -71.41129, 'monument', { m: 'hiker' }],
		['The bus terminal', 41.82466, -71.41205, 'land', { m: 'kennedyterminal', face: 315 }],
		['The Federal Building', 41.82582, -71.41047, 'land', { m: 'federalbuilding', face: 226 }],
		['One Financial Plaza', 41.82533, -71.41008, 'land', { m: 'onefinancial' }],
		['50 Kennedy Plaza', 41.82494, -71.41059, 'land', { m: 'fiftykennedy' }],
		['The tower at 40 Westminster', 41.82497, -71.40921, 'land', { m: 'textron' }],
		["The Turk's Head Building", 41.82461, -71.40995, 'land', { m: 'turkshead', face: 90 }],
		['The Arcade', 41.82396, -71.41043, 'land', { m: 'arcade', face: 315 }],
		['The Biltmore', 41.82443, -71.41339, 'land', { m: 'biltmore' }],
		['The Hospital Trust Building', 41.82561, -71.40969, 'land', { m: 'hospitaltrust' }],
		['The old Union Station', 41.82580, -71.41330, 'land', { m: 'unionstation', face: 135 }],
		// Downcity
		['The Performing Arts Center', 41.82120, -71.41213, 'land', { m: 'ppac' }],
		['Grace Church', 41.82183, -71.41352, 'church', { m: 'gracechurch' }],
		['Beneficent Church (Round Top)', 41.82001, -71.41352, 'church', { m: 'roundtop' }],
		['The Cathedral of Saints Peter and Paul', 41.81930, -71.41655, 'church', { m: 'cathedral', face: 330 }],
		['The arena', 41.82351, -71.41806, 'land', { m: 'arena' }],
		['The hotel tower', 41.82522, -71.41599, 'land', { m: 'omni' }],
		['The Residences', 41.82500, -71.41528, 'land', { m: 'residences' }],
		// Capital Center and the rivers
		['Waterplace Park', 41.82685, -71.41394, 'monument', { m: 'waterplace' }],
		['One Citizens Plaza', 41.82742, -71.41078, 'land', { m: 'onecitizens' }],
		['The Waterplace towers', 41.82744, -71.41277, 'land', { m: 'waterplacetowers' }],
		['The Masonic Temple', 41.82998, -71.41657, 'land', { m: 'masonictemple', face: 60 }],
		// Memorial Park, South Main Street, the foot of the hill
		['The World War I Memorial', 41.82518, -71.40783, 'monument', { m: 'ww1memorial' }],
		['The Gun Totem', 41.82500, -71.40800, 'monument', { m: 'guntotem' }],
		['The Irish Famine Memorial', 41.82334, -71.40786, 'monument', { m: 'irishfamine' }],
		['The County Courthouse', 41.82549, -71.40708, 'land', { m: 'courthouse', face: 270 }],
		['The Old Stone Bank', 41.82456, -71.40669, 'land', { m: 'oldstonebank', face: 270 }],
		['The Market House', 41.82583, -71.40829, 'land', { m: 'markethouse' }],
		['The First Baptist Church in America', 41.82747, -71.40828, 'church', { m: 'firstbaptist', face: 270 }],
		['The Fleur-de-Lys Studios', 41.82778, -71.40917, 'land', { m: 'fleurdelys' }],
		['The Cathedral of St. John', 41.83110, -71.40999, 'church', { m: 'stjohncathedral', face: 270 }],
		// College Hill and Benefit Street
		['Roger Williams, at Prospect Terrace', 41.82983, -71.40737, 'monument', { m: 'rogerwilliams', face: 270 }],
		['The Old State House', 41.82915, -71.40873, 'land', { m: 'oldstatehouse', face: 270 }],
		['The State Arsenal', 41.82849, -71.40834, 'land', { m: 'statearsenal' }],
		['The Athenaeum', 41.82584, -71.40628, 'land', { m: 'athenaeum', face: 270 }],
		['The First Unitarian Church', 41.82439, -71.40498, 'church', { m: 'firstunitarian' }],
		['The John Brown House', 41.82316, -71.40333, 'land', { m: 'johnbrownhouse' }],
		['The Van Wickle Gates', 41.82612, -71.40450, 'monument', { m: 'vanwickle', face: 270 }],
		['Carrie Tower', 41.82677, -71.40449, 'monument', { m: 'carrietower' }],
		['The John Hay Library', 41.82643, -71.40497, 'land', { m: 'johnhay', face: 90 }],
		['Sayles Hall', 41.82621, -71.40253, 'land', { m: 'sayleshall', face: 270 }],
		['The Sciences Library', 41.82696, -71.40017, 'land', { m: 'scili' }],
		['Central Congregational Church', 41.82897, -71.39606, 'church', { m: 'centralcong' }],
		["St. Joseph's Church", 41.82143, -71.39673, 'church', { m: 'stjosephs' }],
		// Fox Point, the harbour, the Jewelry District
		['The river footbridge', 41.82030, -71.40509, 'bridge', { m: 'pedbridge', prop: 1, face: 0 }],
		['The Point Street Bridge', 41.81806, -71.40348, 'bridge', { m: 'pointstbridge', prop: 1, along: 1 }],
		['The Hurricane Barrier', 41.81601, -71.40149, 'bridge', { m: 'hurricanebarrier', prop: 1, face: 0 }],
		['The Iway bridge', 41.81549, -71.40138, 'bridge', { m: 'iwaybridge', prop: 1, along: 1 }],
		['The Manchester Street power station', 41.81606, -71.40499, 'works', { m: 'powerstation' }],
		['South Street Landing', 41.81840, -71.40607, 'land', { m: 'southstreetlanding' }],
		['The Innovation Center', 41.82022, -71.40866, 'land', { m: 'wexford' }],
		// Federal Hill, Broadway, the West End
		['The Church of the Holy Ghost', 41.82376, -71.43310, 'church', { m: 'holyghost' }],
		['The fountain in DePasquale Square', 41.82388, -71.42691, 'monument', { m: 'depasquale' }],
		['The Cranston Street Armory', 41.81259, -71.43051, 'land', { m: 'cranstonarmory' }],
		['Barnaby Castle', 41.82045, -71.42767, 'land', { m: 'barnabycastle' }],
	],
	eastprov: [
		['The Crook Point Bascule Bridge', 41.82379, -71.38497, 'bridge', { m: 'crookpoint', prop: 1, face: 0 }],
		['George Redman Linear Park', 41.81884, -71.38700, 'bridge', { m: 'redmanpark', prop: 1, beside: 5 }],
		['The new Washington Bridge (being built)', 41.81945, -71.38700, 'bridge', { m: 'bridgeworks', prop: 1, beside: 7 }],
		['The Dexter Road tanks', 41.83200, -71.37120, 'works', { m: 'tankfarm' }],
		['The radio mast', 41.82106, -71.38477, 'works', { m: 'radiomast' }],
		["Oddfellows' Hall", 41.81733, -71.38163, 'land', { m: 'oddfellows' }],
		["St. Mary's Church", 41.81677, -71.38062, 'church', { m: 'stmarysep' }],
		['The old bank at the bridge', 41.81772, -71.38303, 'land', { m: 'oldbank' }],
		['Sacred Heart Church', 41.82003, -71.37779, 'church', { m: 'sacredheart' }],
		['Haven Methodist Church', 41.82001, -71.37437, 'church', { m: 'havenmethodist' }],
		['St. Francis Xavier Church', 41.81716, -71.37305, 'church', { m: 'stfrancisxavier' }],
		['The World War I Memorial', 41.81970, -71.37041, 'monument', { m: 'doughboy' }],
		['The old Central High', 41.81946, -71.36917, 'land', { m: 'centralhigh' }],
		['The Post Office', 41.81899, -71.37648, 'land', { m: 'eppostoffice' }],
		['The Kent Heights water tanks', 41.80330, -71.35840, 'works', { m: 'kentheightstanks' }],
		['Parkway Tower', 41.82537, -71.35664, 'land', { m: 'parkwaytower' }],
		['The Phillip Walker House', 41.83028, -71.36389, 'land', { m: 'walkerhouse' }],
		['Tockwotton', 41.81550, -71.38765, 'land', { m: 'tockwotton' }],
		["St. Martin's Church", 41.83224, -71.38584, 'church', { m: 'stmartins' }],
		['Wayland Manor', 41.83071, -71.38724, 'land', { m: 'waylandmanor' }],
		["Brown's boathouse", 41.81835, -71.38863, 'land', { m: 'boathouse' }],
	],
};
