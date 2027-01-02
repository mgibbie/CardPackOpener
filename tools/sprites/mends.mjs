// mends.mjs — what each repaired creature needed, seen by eye beside its drawing and its battle sprite (2026-12-31). One line a creature.
//   set      where its drawings are (tools/sprites/raw/<set>/<num>)
//   i, w, a  the rows of Idle, Walk and Attack put together from the frames that are right, e.g. w: { 1: 'm0 1 i2 3:0' }: row 1 of
//            Walk is its frame 0 mirrored, its frame 1, Idle's frame 2 of the same row, and frame 0 of Walk's row 3.
//            Rows: 0 Down, 1 DownRight, 2 Right, 3 UpRight, 4 Up. An Idle row of one frame four times is made to breathe.
//   lunge    the Attack rows made in code from Idle's first frame: back, forward, back to its place
//   height   its height in pixels, where the usual one (pack.mjs pmdHeight) hides its face
//   dark     how dark a colour counts as a black line (50 unless given: less for a creature that is nearly black itself)
//   lift     its colours made this much lighter, so that it can be told from its outline
//   palette  which drawings its colours are taken from ('w': only the Walk drawing); the others are drawn in the same colours
//   same     Idle and Attack drawn at Walk's own scale (else each is sized by how much of the creature there is)
//   look     shrink.mjs LOOK, where the usual numbers lose something (stick: thin dark stalks; glow: a light in a dark body)
//   drawnBack its own drawn back, not the one made by hand in backs.mjs
//   gait     liven.mjs GAITS, for one that does not walk on legs
export const MENDS = {
	'12': { set: 'gemini-pilot' },   // Butterfree
	'16': { set: 'gemini-pilot', w: { 1: 'm0 1 m2 m3' } },   // Pidgey
	'72': { set: 'gemini-pilot', i: { 1: 'm0 m1 m2 m3', 4: 'w0 w1 w2 w3' }, gait: 'float' },   // Tentacool
	'92': { set: 'gemini-pilot', i: { 0: 'a0 ma0 a0 ma0' }, w: { 0: 'a0 ma0 a0 ma0' }, gait: 'float', dark: 30, lift: 1.2 },   // Gastly
	'592': { set: 'gemini-canon', gait: 'float' },   // Frillish
	'514': { set: 'gemini-canon', i: { 4: 'w0 w1 w0 w1' }, w: { 0: '0 m1 m2 m3', 4: '0 1 m2 m3' }, a: { 0: 'm0 m1 m2 m3' } },   // Simisear
	'522': { set: 'gemini-canon' },   // Blitzle
	'523': { set: 'gemini-canon' },   // Zebstrika
	'591': { set: 'gemini-canon', w: { 0: 'i0 i1 i2 i3', 1: 'i0 i1 i2 i3', 2: 'i0 i1 i2 i3', 3: 'i0 i1 i2 i3', 4: 'i0 i1 i2 i3' }, lunge: '01234', gait: 'sway' },   // Amoonguss
	'616': { set: 'gemini-canon', i: { 0: 'w0 w1 w2 w3', 1: 'w0 w1 w2 w3', 2: 'w0 w1 w2 w3', 3: 'w0 w1 w2 w3', 4: 'w0 w1 w2 w3' }, lunge: '01234', palette: 'w', gait: 'sway' },   // Shelmet
	'735': { set: 'gemini-canon', palette: 'w' },   // Gumshoos
	'756': { set: 'gemini-canon', i: { 0: 'w0 w1 w2 w3', 1: 'w0 w1 w2 w3', 2: 'w0 w1 w2 w3', 3: 'w0 w1 w2 w3', 4: 'w0 w1 w2 w3' }, lunge: '01234', palette: 'w' },   // Shiinotic
	'837': { set: 'gemini-canon', i: { 0: 'a0 a3 a0 a3', 4: 'a0 a3 a0 a3' }, w: { 0: 'a0 a1 a2 a3', 1: 'i0 i1 i2 i3', 2: 'i0 i1 i2 i3', 3: 'i0 i1 i2 i3', 4: 'a0 a1 a2 a3' }, lunge: '3', dark: 30, lift: 1.25 },   // Rolycoly
	'838': { set: 'gemini-canon', dark: 20, lift: 1.35, look: { glow: 0.12 }, add: ['a84030', '6e3232'] },   // Carkol
	'839': { set: 'gemini-canon', dark: 20, lift: 1.35, look: { glow: 0.12 }, add: ['a84030', '6e3232'] },   // Coalossal
	'866': { set: 'gemini-canon', w: { 0: '1 2 3 2', 4: '0 1 2 1' }, a: { 0: '0 0 2 3', 1: '0 0 2 3', 2: '0 0 2 3', 3: '0 0 2 3', 4: '0 1 1 3' } },   // Mr. Rime
	'943': { set: 'gemini-canon', i: { 1: 'm0 m1 m2 m3', 4: 'w0 w1 w2 w3' }, add: ['e8a030'], look: { glow: 0.15 } },   // Mabosstiff
	'947': { set: 'gemini-canon', i: { 1: '2:0 2:1 2:2 2:3' }, w: { 0: '0 1 3 1', 1: '2:0 2:1 2:2 2:3' }, lunge: '01234', gait: 'float' },   // Brambleghast
	'956': { set: 'gemini-canon', i: { 1: 'm0 m1 m2 m3', 4: '0 0 0 0' }, w: { 1: 'm0 m1 m2 m3', 4: '0 1 0 1' }, a: { 4: '0 0 2 3' } },   // Espathra
	'986': { set: 'gemini-canon', i: { 4: 'a0 a3 a0 a3' }, w: { 4: 'a0 a1 a2 a3' } },   // Brute Bonnet
	'1014': { set: 'gemini-canon', w: { 3: 'i0 i1 i2 i3' }, dark: 25, lift: 1.45 },   // Okidogi
	'-1': { set: 'gemini-b1' },   // Syclar
	'-2': { set: 'gemini-b1', i: { 0: 'w1 mw1 w1 mw1' }, w: { 0: '1 m1 1 m1' }, lunge: '0' },   // Syclant
	'-4': { set: 'gemini-b1', i: { 1: 'a0 a3 a0 a3' }, height: 29 },   // Embirch
	'-7': { set: 'gemini-b1', i: { 0: '0 1 2 1', 2: 'm0 m1 m2 m3' }, w: { 0: '1 3 1 3', 3: 'i0 i1 i2 i3', 4: '2 3 2 3' }, a: { 4: '1 1 2 1' }, height: 32, gait: 'float' },   // Breezi
	'-9': { set: 'gemini-b1', i: { 0: '0 1 2 1' }, gait: 'float', height: 28 },   // Rebble
	'-10': { set: 'gemini-b1', i: { 0: 'w0 w1 w2 w3', 4: 'w0 w1 w2 w3' }, a: { 0: '1 1 2 1', 4: '1 1 2 1' }, gait: 'float' },   // Tactite
	'-13': { set: 'gemini-b1', w: { 1: 'i0 i1 i2 i3', 2: 'i0 i1 i2 i3', 3: 'i0 i1 i2 i3' }, gait: 'sway' },   // Arghonaut
	'-17': { set: 'gemini-b1', i: { 0: '0 1 0 1' }, look: { stick: 0.07 } },   // Krilowatt
	'-18': { set: 'gemini-b1', i: { 3: 'w0 w0 w0 w0' }, look: { stick: 0.11 } },   // Voodoll
	'-19': { set: 'gemini-b1', i: { 0: '0 0 0 0', 1: 'w0 w0 w0 w0', 3: 'w0 w0 w0 w0', 4: '0 1 2 1' }, w: { 0: '0 2 0 2', 1: '0 2 0 2', 3: '0 2 0 2', 4: '0 2 0 2' } },   // Voodoom
	'-22': { set: 'gemini-b1', w: { 4: '0 1 0 1' }, a: { 4: '0 1 2 0' }, height: 26 },   // Necturine
	'-24': { set: 'gemini-b1', i: { 4: 'w0 w1 w2 w3' }, a: { 0: '1 1 2 1' }, gait: 'sway' },   // Mollux
	'-26': { set: 'gemini-b1', w: { 4: '0 1 0 1' }, gait: 'float' },   // Argalis
	'-29': { set: 'gemini-b1', i: { 0: 'w1 w2 w1 w2', 1: 'a0 a3 a0 a3', 2: 'w0 w1 w0 w1', 3: 'a0 a3 a0 a3' }, w: { 0: '1 2 1 2', 1: '2 3 2 3', 2: '0 1 0 1', 3: 'a0 a3 a0 a3', 4: '0 2 0 2' }, a: { 2: 'w0 1 2 w0' }, gait: 'sway' },   // Malaconda
	'-30': { set: 'gemini-b1' },   // Cawdet
	'-31': { set: 'gemini-b1', i: { 0: '1 2 1 2', 4: '0 1 2 1' } },   // Cawmodore
	'-34': { set: 'gemini-b1', i: { 2: 'w0 w1 w2 w3' }, a: { 2: 'w0 1 2 w0' }, lunge: '3', gait: 'float' },   // Snugglow
	'-35': { set: 'gemini-b1', gait: 'float' },   // Plasmanta
	'-36': { set: 'gemini-b1' },   // Floatoy
	'-39': { set: 'gemini-b1', dark: 22, lift: 1.2, gait: 'sway' },   // Crucibelle
	'-43': { set: 'gemini-b1', i: { 4: '0 1 0 1' }, w: { 3: '0 1 2 1', 4: '0 1 0 1' } },   // Mumbao
	'-45': { set: 'gemini-b1' },   // Fawnifer
	'-46': { set: 'gemini-b1', lunge: '4' },   // Electrelk
	'-49': { set: 'gemini-b1', a: { 4: '0 1 1 0' } },   // Smoguana
	'-51': { set: 'gemini-b1', i: { 2: 'm0 m1 m2 m3' }, a: { 2: 'm0 m1 m2 m3' }, height: 28 },   // Swirlpool
	'-52': { set: 'gemini-b1', i: { 0: 'a3 a3 a3 a3', 1: 'a0 a3 a0 a3' }, w: { 0: '1 2 3 2', 1: 'm0 m1 m2 m1', 4: '0 2 0 2' } },   // Coribalis
	'-53': { set: 'gemini-b1', i: { 1: 'm0 m1 m2 m3' } },   // Snaelstrom
	'-57': { set: 'gemini-b1', i: { 1: 'w0 w1 w2 w3', 3: '0 1 0 1', 4: 'a0 a0 a0 a0' }, w: { 4: 'a0 a0 a0 a0' } },   // Astrolotl
	'-59': { set: 'gemini-b1', w: { 0: 'i0 i1 i2 i3' }, a: { 1: 'i0 1 2 i0', 4: '0 3 2 3' }, lunge: '0', dark: 30, lift: 1.2 },   // Miasmaw
	'-61': { set: 'gemini-b1', i: { 1: 'm0 m1 m2 m3', 3: 'm0 m1 m2 m3', 4: 'w1 w1 w1 w1' }, w: { 1: 'm0 m1 m2 m3', 4: '1 2 1 2' }, a: { 4: '1 1 2 1' }, dark: 25, lift: 1.25, look: { glow: 0.1 }, add: ['e01818'] },   // Nohface
	'-64': { set: 'gemini-b1', i: { 0: 'w1 w3 w1 w3' }, w: { 0: '1 3 1 3' }, gait: 'sway' },   // Dorsoil
	'-65': { set: 'gemini-b1', i: { 0: 'w0 w0 w0 w0', 3: 'w0 w0 w0 w0', 4: 'w0 w0 w0 w0' }, w: { 0: '0 3 0 3' }, a: { 0: 'w0 1 2 w0', 1: 'm0 1 2 m3', 2: 'm0 1 2 m3', 4: '3 1 2 3' }, gait: 'sway', height: 26, look: { stick: 0.11 } },   // Protowatt
	'-70': { set: 'gemini-b1', i: { 2: 'w0 w1 w2 w3' } },   // Scattervein
	'-73': { set: 'gemini-b1', i: { 0: '0 m0 0 m0', 4: '0 m0 0 m0' }, w: { 0: 'i0 mi0 i0 mi0', 4: 'i0 mi0 i0 mi0' }, a: { 0: 'i0 1 2 i0', 4: 'i0 1 2 i0' }, height: 34 },   // Chuggon
	'-75': { set: 'gemini-b1', w: { 4: 'i0 i1 i2 i3' }, height: 40, gait: 'sway' },   // Chuggalong
	'-77': { set: 'gemini-b1', i: { 0: 'w3 w3 w3 w3', 4: 'w2 w2 w2 w2' }, w: { 0: '3 3 3 3', 4: '2 2 2 2' }, a: { 0: 'w3 1 2 w3', 4: '3 1 2 3' }, lunge: '3' },   // Shox
	'-101': { set: 'gemini-b1', i: { 4: '1 1 1 1' }, w: { 0: '0 1 0 1', 4: 'i1 i2 i1 i2' }, a: { 4: 'i1 i2 i1 i2' }, lunge: '4' },   // Metalynx
	'-102': { set: 'gemini-b1', a: { 1: 'm0 m1 m2 m3', 2: 'm0 1 2 m3' }, dark: 18, lift: 1.25 },   // Raptorch
	'-103': { set: 'gemini-b1', i: { 1: 'm0 m1 m2 m3', 3: '0 1 0 1' }, w: { 4: '0 1 2 1' }, dark: 28, lift: 1.2 },   // Archilles
	'-110': { set: 'gemini-b1', i: { 0: '1 2 1 2', 1: 'm0 m1 m2 m3', 4: '1 2 3 2' }, w: { 1: '1 2 3 2' }, gait: 'float', same: 1, dark: 30, lift: 1.25 },   // Splendifowl
	'-117': { set: 'gemini-b1', w: { 0: '1 2 3 2' }, a: { 0: 'i0 1 2 3', 2: 'm0 1 2 3' }, gait: 'sway' },   // Grozard
	'-118': { set: 'gemini-b1', i: { 0: 'w0 w1 w0 w1', 4: 'w1 w2 w1 w2' }, w: { 4: '1 2 1 2' }, a: { 4: '3 1 2 3' }, height: 36 },   // Terlard
	'-119': { set: 'gemini-b1', gait: 'float', height: 32 },   // Tonemy
	'-121': { set: 'gemini-b1', i: { 0: '0 2 0 2', 3: 'm0 m1 m2 m3' }, a: { 2: 'm0 1 2 3' }, gait: 'sway' },   // Dunseraph
	'-125': { set: 'gemini-b2', i: { 1: 'm0 m1 m2 m3', 2: 'w0 w1 w2 w3', 3: 'w0 w1 w2 w3', 4: 'w0 w1 w2 w3' }, a: { 1: '0 1 m2 3' }, lunge: '3' },   // Feleng
	'-127': { set: 'gemini-b2', i: { 4: 'w0 w0 w0 w0' }, drawnBack: 1 },   // Feliger
	'-129': { set: 'gemini-b2', i: { 4: 'a3 a3 a3 a3' }, w: { 3: '0 1 3 1', 4: 'a3 a3 a3 a3' }, gait: 'float', height: 32 },   // Owten
	'-130': { set: 'gemini-b2', i: { 0: 'w0 w1 w0 w1', 4: 'w0 w1 w0 w1' } },   // Eshouten
	'-131': { set: 'gemini-b2', i: { 0: 'w0 w2 w0 w2', 1: 'w0 w2 w0 w2', 2: 'w0 w2 w0 w2', 3: 'w0 w2 w0 w2', 4: 'w0 w2 w0 w2' }, lunge: '01234', dark: 30, lift: 1.25 },   // Smore
	'-132': { set: 'gemini-b2', i: { 4: 'a0 a3 a0 a3' }, w: { 4: 'a0 a1 a2 a3' }, dark: 30, lift: 1.2 },   // Firoke
	'-133': { set: 'gemini-b2', i: { 0: 'w0 w1 w2 w3', 1: 'w0 w1 w2 w3', 2: 'w0 w1 w2 w3', 3: 'w0 w1 w2 w3', 4: 'w0 w1 w2 w3' }, gait: 'float' },   // Brailip
	'-135': { set: 'gemini-b2', i: { 0: 'w0 w2 w0 w2', 1: 'mw0 mw2 mw0 mw2', 2: 'w0 w2 w0 w2', 3: 'w0 w2 w0 w2', 4: 'w0 w2 w0 w2' }, w: { 1: 'm0 m1 m2 m3' } },   // Tancoon
	'-136': { set: 'gemini-b2', i: { 4: 'a3 a3 a3 a3' }, w: { 4: 'a3 a1 a3 a1' } },   // Tanscure
	'-138': { set: 'gemini-b2' },   // Sponaree
	'-139': { set: 'gemini-b2', i: { 4: 'a0 a1 a0 a1' }, w: { 0: 'i0 i1 i2 i3', 3: 'i0 i1 i2 i3', 4: 'a0 a1 a0 a1' }, a: { 0: '0 1 2 0', 3: '0 1 2 0', 4: '0 1 2 0' } },   // Pahar
	'-140': { set: 'gemini-b2', i: { 1: 'w0 w1 w0 w1' }, a: { 0: '0 1 2 0', 2: 'w0 w1 2 w0' } },   // Palij
	'-144': { set: 'gemini-b2', gait: 'float', height: 34 },   // Cometeor
	'-145': { set: 'gemini-b2', i: { 0: 'w0 w0 w0 w0', 1: 'w0 w0 w0 w0', 2: 'w0 w0 w0 w0', 3: 'w0 w0 w0 w0', 4: 'w0 w0 w0 w0' }, dark: 22, lift: 1.35 },   // Astronite
	'-146': { set: 'gemini-b2', i: { 4: 'a3 a3 a3 a3' }, w: { 4: 'a3 a1 a3 ma1' }, a: { 4: '3 1 2 3' }, dark: 14, lift: 1.4, drawnBack: 1 },   // Baashaun
	'-149': { set: 'gemini-b2' },   // Tricwe
	'-159': { set: 'gemini-b2', i: { 0: '1 2 1 2', 4: '1 2 3 2' } },   // Cocaran
	'-161': { set: 'gemini-b2', w: { 3: 'm0 m1 m2 m3', 4: '0 1 2 1' }, height: 32 },   // Cocancer
	'-165': { set: 'gemini-b2', i: { 0: 'w0 w1 w2 w1', 1: 'w0 w1 w2 w1', 2: 'w0 w1 w2 w1', 3: 'w0 w1 w2 w1', 4: 'w0 w1 w2 w1' }, gait: 'slither' },   // Cassnail
	'-173': { set: 'gemini-b2', height: 32 },   // S51
	'-174': { set: 'gemini-b2', i: { 0: 'w0 w2 w0 w2', 1: 'w0 w2 w0 w2', 2: 'w0 w2 w0 w2', 3: 'w0 w2 w0 w2', 4: 'w0 w2 w0 w2' }, height: 36, dark: 30, lift: 1.25 },   // S51-A
	'-176': { set: 'gemini-b2', i: { 0: 'w0 w2 w0 w2', 3: 'w0 w2 w0 w2', 4: 'a3 a3 a3 a3' }, w: { 4: 'a3 a3 a3 a3' }, height: 34 },   // Paraboom
	'-179': { set: 'gemini-b2', i: { 0: 'w0 w2 w0 w2', 1: 'w0 w2 w0 w2', 2: 'w0 w2 w0 w2', 3: 'w0 w2 w0 w2', 4: 'w0 w2 w0 w2' }, a: { 2: '0 1 2 0' }, dark: 30, lift: 1.25 },   // Chimical
	'-180': { set: 'gemini-b2', w: { 0: '1 2 3 2', 1: 'm0 m1 m2 m3' } },   // Chimaconda
	'-181': { set: 'gemini-b2', w: { 1: 'm0 m1 m2 m3', 4: '0 m1 2 3' }, a: { 1: 'm0 1 2 m3', 2: 'm0 1 2 m3' } },   // Tikiki
	'-183': { set: 'gemini-b2', i: { 0: '0 1 2 1', 1: 'm0 m1 m2 m3' }, w: { 4: 'i0 i1 i2 i3' }, dark: 30, lift: 1.25 },   // Unymph
	'-188': { set: 'gemini-b2', lunge: '01234', gait: 'sway' },   // Tracton
	'-190': { set: 'gemini-b2', w: { 4: '0 1 2 1' } },   // Dermafrost
	'-195': { set: 'gemini-b2', w: { 3: 'i0 i1 i2 i3' }, a: { 0: '0 2 2 3' }, dark: 30, lift: 1.2 },   // Saidine
	'-198': { set: 'gemini-b2', w: { 4: '0 1 0 1' } },   // Syrentide
	'-200': { set: 'gemini-b2', w: { 0: 'i0 i1 i2 i3', 4: 'i0 i1 i2 i3' }, a: { 0: '0 1 0 3' } },   // Jackdeary
	'-202': { set: 'gemini-b2', i: { 4: 'a0 a3 a0 a3' }, w: { 0: 'i0 i1 i2 i3', 1: 'i0 i1 i2 i3', 2: 'i0 i1 i2 i3', 3: 'i0 i1 i2 i3', 4: 'a0 a3 a0 a3' }, lunge: '01234', dark: 30, lift: 1.25 },   // Duplicat
	'-206': { set: 'gemini-b2', i: { 0: 'a0 a3 a0 a3', 4: '0 1 2 1' }, dark: 22, lift: 1.4 },   // Gargryph
	'-207': { set: 'gemini-b2', i: { 1: '2:0 2:1 2:2 2:3', 3: '2:0 2:1 2:2 2:3', 4: 'a0 a3 a0 a3' }, w: { 0: 'i0 i1 i2 i3', 1: 'i2:0 i2:1 i2:2 i2:3', 2: 'i2:0 i2:1 i2:2 i2:3', 3: 'i2:0 i2:1 i2:2 i2:3', 4: 'a0 a3 a0 a3' }, a: { 1: '2:0 2:1 2:2 2:3', 3: '2:0 2:1 2:2 2:3' }, lunge: '0', dark: 30, lift: 1.1 },   // Masking
	'-208': { set: 'gemini-b2', i: { 4: 'w0 w1 w2 w3' }, lunge: '04', height: 34 },   // Dramsama
	'-214': { set: 'gemini-b2', i: { 4: 'a0 a0 a0 a0' }, w: { 4: 'a0 a0 a0 a0' }, lunge: '4' },   // Pufluff
	'-219': { set: 'gemini-b2', w: { 0: '0 1 2 1', 1: 'm0 m1 m2 m3' }, a: { 0: '1 1 2 1', 1: 'm0 1 2 m3' }, height: 34, lunge: '1' },   // Frosthra
	'-220': { set: 'gemini-b2', lunge: '04' },   // Fafurr
	'-222': { set: 'gemini-b2', i: { 0: 'w0 w1 w0 w1', 4: '0 2 0 2' }, w: { 0: '0 1 2 1', 1: 'm0 m1 m2 m3', 4: '0 2 0 2' } },   // Shrimputy
	'-223': { set: 'gemini-b2', w: { 0: 'i0 i1 i2 i3', 4: 'i0 i1 i2 i3' } },   // Krilvolver
	'-224': { set: 'gemini-b2', i: { 0: 'w0 w1 w2 w1', 1: 'w0 w1 w2 w1', 2: 'w0 w1 w2 w1', 3: 'w0 w1 w2 w1', 4: 'w0 w1 w2 w1' }, gait: 'sway' },   // Lavent
	'-240': { set: 'gemini-b3' },   // Oblivicorn
	'-248': { set: 'gemini-b3', i: { 1: 'm0 m1 m2 m3', 2: 'm0 m1 m2 m3' } },   // Laissure
	'-249': { set: 'gemini-b3', w: { 0: 'i0 i1 i2 i3', 4: 'i0 i1 i2 i3' }, dark: 30, lift: 1.25 },   // Volchik
	'-253': { set: 'gemini-b3', i: { 4: 'w1 w1 w1 w1' }, w: { 1: 'm0 m1 m2 m3', 2: 'm0 m1 m2 m3', 4: '1 3 1 3' }, a: { 4: '1 1 2 3' }, dark: 30, lift: 1.25 },   // Fallengel
	'-255': { set: 'gemini-b3', w: { 0: 'i0 i1 i2 i3', 1: 'i0 i1 i2 i3', 2: 'i0 i1 i2 i3', 3: 'i0 i1 i2 i3', 4: 'i0 i1 i2 i3' }, gait: 'float', height: 34 },   // Seikamater
	'-258': { set: 'gemini-b3', i: { 0: 'w0 w1 w2 w3', 1: 'w0 w1 w2 w3', 2: 'w0 w1 w2 w3', 3: 'w0 w1 w2 w3', 4: 'w0 w1 w2 w3' }, lunge: '01234', gait: 'sway' },   // Leviathao
	'-260': { set: 'gemini-b3', i: { 1: 'w0 w2 w0 w2' }, dark: 30, lift: 1.25 },   // Lanthan
	'-261': { set: 'gemini-b3', w: { 1: 'i0 i1 i2 i3', 2: 'i0 i1 i2 i3', 3: 'i0 i1 i2 i3', 4: 'i0 i1 i2 i3' }, dark: 30, lift: 1.25 },   // Actan
	'-263': { set: 'gemini-b3', i: { 0: 'w0 w1 w2 w3', 1: 'w0 w1 w2 w3', 2: 'w0 w1 w2 w3', 3: 'w0 w1 w2 w3', 4: 'w0 w1 w2 w3' }, a: { 0: 'w0 1 2 w0', 1: 'w0 1 2 w0', 2: 'w0 1 2 w0', 3: 'w0 1 2 w0', 4: 'w0 1 2 w0' }, gait: 'float', height: 36 },   // Aotius
	'-264': { set: 'gemini-b3', i: { 1: 'w0 w1 w2 w3', 2: 'w0 w1 w2 w3', 3: 'w0 w1 w2 w3', 4: 'w0 w0 w0 w0' }, w: { 4: '0 0 0 0' }, lunge: '14', height: 40, gait: 'sway', dark: 30, lift: 1.2 },   // Mutios
	'-266': { set: 'gemini-b3', height: 28 },   // Mobipup
	'-272': { set: 'gemini-b3' },   // Bamboon
	'-163': { set: 'refused-code', gait: 'float', dark: 30, lift: 1.25 },   // Tubjaw
	'-164': { set: 'refused-code', gait: 'float', dark: 30, lift: 1.25 },   // Tubareel
};
