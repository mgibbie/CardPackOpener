"""The atlas of ALOLA: which maps there are, how large, how they join, which door leads where, and where each choke point stands.

    python -B tools/regions/ALOLA/ground/atlas_make.py     writes atlas.json, chokes.json and ATLAS.md, only when every check passes

Places and how they join come from Plans/regions/ALOLA.md, the order in which roads open from ../chokes.json. Every size, offset, street
plan and room is our own design, in tiles of 16 px (a screen is 15 x 10). Nothing here is measured off a game's map.
The helpers and the checks began as a copy of KALOS/ground/atlas_make.py; each island is planned on one grid."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import atlas_holds as holds              # what each map must hold, what is ours, the colours of the caves, where FLY lands
KIT = os.path.join(HERE, '..', '..', '..', 'mapkit', 'sheets')
NOTES = os.path.join(HERE, '..', '..', '..', '..', 'Plans', 'regions', 'ALOLA.md')
PATH = json.load(open(os.path.join(HERE, '..', 'chokes.json'), encoding='utf8'))
MAPS, JOINS, DOORS, AT, NECKS, SHUT, LINKS = {}, [], [], {}, [], [], []
BACK = {'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left'}
START = 'AlolaHauoliMarina'
SAND, ASPHALT, PAVING, PLANKS, SEA, SNOW, STONE, DIRT = 'warm sand path', 'grey asphalt', 'pale paving', 'planks', 'sea', 'trodden snow', 'worn stone', 'bare earth'
LETTER = {SAND: 's', ASPHALT: 'r', PAVING: '#', PLANKS: 'p', SEA: 'w', STONE: 'k', DIRT: 'd'}        # the letter a drawn sheet must have to make such a border


# ---------------------------------------------------------------- helpers

def words(n):
    """AlolaDiglettsTunnel_1FLoop -> ALOLA_DIGLETTS_TUNNEL_1F_LOOP, AlolaRoute4 -> ALOLA_ROUTE4"""
    n = re.sub(r'([a-z])([A-Z])', r'\1_\2', n)
    n = re.sub(r'([0-9])([A-Z])(?=[a-z])', r'\1_\2', n)
    return re.sub(r'([0-9]F)([A-Z])', r'\1_\2', n).upper()


def kebab(n):
    return words(n).replace('_', '-').lower()


def out(name, place, kind, w, h, sheet, memo, at=None):
    """a map in the open or a cave; `at` where it lies on its island's grid"""
    assert name not in MAPS, name
    MAPS[name] = dict(name=name, place=place, kind=kind, size=[w, h], sheet=sheet, memorable=memo, shared=None)
    if at:
        AT[name] = at


def grid(a, side, b, lo, width, road=SAND):
    """b lies on this side of a; the opening begins at the island grid's own number lo. One road over the border, the same on both sides"""
    k = 0 if side in ('up', 'down') else 1
    x, y, p, q = AT[a], AT[b], MAPS[a]['size'], MAPS[b]['size']
    touch = {'up': y[1] + q[1] == x[1], 'down': x[1] + p[1] == y[1], 'left': y[0] + q[0] == x[0], 'right': x[0] + p[0] == y[0]}
    assert touch[side], '%s and %s do not touch' % (a, b)
    JOINS.append((a, side, b, lo - x[k], lo - y[k], width, road))


def door(a, da, b, db='mat'):
    DOORS.append((a, da, b, db))


def drawn(name):
    """a set of ours for open country and caves, tools/mapkit/sheets/alola_*.json; what it lacks stands in GAPS"""
    return ['hoenn', 'Alola' + name]


def inside(name):
    """a set of ours for rooms and halls"""
    return ['hoenn', 'Alola' + name, 'Building']


def kalos(name):
    """a set for rooms that Kalos has drawn already"""
    return ['hoenn', 'Kalos' + name, 'Building']


def neck(step, a, b, what, more=None, width=None):
    """a choke point. b is a map (the join between the two is the neck) or a door of a. `more` parts several necks of one step"""
    NECKS.append(dict(id=step, map=a, to=b, what=what, spot='choke-%s%s' % (step, '-' + more if more else ''), width=width))


def desk(step, a, what):
    """a choke of another kind: no tile, a name that is not yet on the list of a ticket desk"""
    NECKS.append(dict(id=step, map=a, to=None, what=what, spot='ticket-desk', width=0, kind='list'))


def shut(a, b, step, by):
    """a join or door that opens with a step for another reason than a choke point: a ride, or the story"""
    SHUT.append((a, b, step, by))


def link(kind, a, spot_a, b, spot_b, step, note, by_list=False):
    """a boat, a lift, a hole in the sky: the story's work, not a warp of the ground. by_list: only the list of a desk shuts it, no choke"""
    LINKS.append(dict(kind=kind, a=a, spotA=spot_a, b=b, spotB=spot_b, opens=step, note=note, **({'list': True} if by_list else {})))


# rooms that several buildings share: one layout, one plan, several maps
ROOMS = inside('Rooms')
COMMON = {
    'TIMBER_HOUSE': (11, 9, 'house', ROOMS, 'a floor of dark boards on posts, a hammock and a rack of fishing rods'),
    'FARMHOUSE': (11, 9, 'house', ROOMS, 'an iron stove, a long table and the stairs behind it'),
    'UPSTAIRS': (9, 8, 'house', ROOMS, 'a bed under a mosquito net'),
    'CENTER': (15, 10, 'center', inside('Center'), 'the nurse in the middle, two shop counters right, the cafe left'),
    'APPAREL': (11, 9, 'mart', inside('Parlours'), 'flowered shirts on the rails, mirrors behind them'),
    'MALASADA': (12, 9, 'mart', inside('Shop'), 'a glass counter of round sugared cakes and tables for two'),
    'SURF_HUT': (9, 8, 'mart', inside('Shop'), 'boards along the wall and wet footprints on the floor'),
    'POLICE': (13, 9, 'house', inside('TownRooms'), 'a desk, a wall of notices and two empty cells'),
    'BUREAU': (13, 9, 'house', inside('TownRooms'), 'posters of all four islands and a wheel of numbers'),
    'FERRY_HALL': (15, 10, 'hall', inside('HarbourHall'), 'the ticket desk under a painted map of the islands'),
    'GUEST_FLOOR': (15, 10, 'house', kalos('Hotel'), 'a corridor with a carpet and three open rooms'),
    'MOTEL_ROOM': (9, 8, 'house', inside('Motel'), 'a lilac bedspread, a lamp, a rattling cooler'),
    'TRAILER': (13, 7, 'house', inside('AetherHome'), 'a narrow white room, a bench of instruments, a cage with its door open'),
    'RUIN_INNER': (15, 20, 'cave', inside('Ruin'), 'three heavy stones on a floor of old carvings'),
    'RUIN_ALTAR': (15, 12, 'cave', inside('Ruin'), 'an altar under a crack of daylight'),
}


def room(name, place, layout, memo=None):
    """a map that uses one of the shared rooms"""
    assert name not in MAPS, name
    w, h, kind, sheet, m = COMMON[layout]
    MAPS[name] = dict(name=name, place=place, kind=kind, size=[w, h], sheet=sheet, memorable=memo or m, shared=layout)
    return name


def shared(town, place, rname, layout, memo=None):
    n = room('%s_%s' % (town, rname), place, layout, memo)
    door(town, kebab(rname) + '-door', n)
    return n


def own(town, place, rname, kind, w, h, sheet, memo):
    """a room of its own behind a door of a map"""
    n = '%s_%s' % (town, rname)
    out(n, place, kind, w, h, sheet, memo)
    door(town, kebab(rname) + '-door', n)
    return n


def center(town, place):
    return shared(town, place, 'PokemonCenter', 'CENTER')


def farm(town, place, rname, memo, up):
    """a house with a room upstairs"""
    n = shared(town, place, rname, 'FARMHOUSE', memo)
    door(n, 'stairs', room(n + '_2F', place, 'UPSTAIRS', up), 'stairs')


def floors(town, place, rname, rows, sheet=None):
    """a tall building: (floor, what) of the shared rooms, linked by one stair each; the lift is a script's work"""
    before = None
    for k, (f, layout, memo) in enumerate(rows):
        n = room('%s_%s_%s' % (town, rname, f), place, layout, memo)
        if before is None:
            door(town, kebab(rname) + '-door', n)
        else:
            door(before, 'stairs-up' if k > 1 else 'stairs', n, 'stairs' if k == len(rows) - 1 else 'stairs-down')
        before = n


def motel(town, place, memos):
    """four doors; a room with a guest or a trace of one is drawn by itself, the empty ones are all the same"""
    for k, memo in enumerate(memos, 1):
        if memo:
            own(town, place, 'MotelRoom%d' % k, 'house', 9, 8, inside('Motel'), memo)
        else:
            shared(town, place, 'MotelRoom%d' % k, 'MOTEL_ROOM')


# ---------------------------------------------------------------- MELEMELE, the yellow island

P = 'Hau\'oli Outskirts'
OK = 'AlolaHauoliOutskirts'
out(OK, P, 'town', 44, 34, drawn('Homes'), 'a big patched beach house on stilts, a surfboard nailed to it, alone on yellow sand', (160, 138))
LODGE = own(OK, P, 'Lodgings', 'house', 13, 10, ROOMS, 'boxes nobody has unpacked, and a MEOWTH asleep on one')
own(LODGE, P, 'Bedroom', 'house', 9, 8, ROOMS, 'your bed under the window, a globe turned to KANTO')
own(LODGE, P, 'Garage', 'house', 11, 8, inside('RoomsSea'), 'a surfboard on the beams and half a car')
LAB = own(OK, P, 'KukuisLab', 'hall', 17, 13, inside('Laboratory'), 'a hole in the roof mended with a net, and a ladder up through it')
own(LAB, P, 'Loft', 'house', 11, 8, inside('Laboratory'), 'a sofa made into a bed between towers of books')
own(LAB, P, 'Basement', 'hall', 15, 12, inside('Laboratory'), 'fish tanks that light the room, five household machines in a row')

R1 = 'AlolaRoute1'
out(R1, 'Route 1', 'route', 62, 46, drawn('Homes'), 'a green slope with a looping path, and the whole bay below it', (146, 92))
center(R1, 'Route 1')

P = 'Trainers\' School'
SC = 'AlolaTrainersSchool'
out(SC, P, 'town', 38, 40, drawn('Yard'), 'a yellow clay court before a long dark roof', (108, 98))
S1 = own(SC, P, '1F', 'hall', 24, 14, inside('School'), 'shoe lockers, one of them full of BERRIES')
own(S1, P, 'NursesRoom', 'house', 11, 8, inside('School'), 'two white beds and a skeleton with a hat')
own(S1, P, 'Classroom', 'house', 13, 10, inside('School'), 'a chalk drawing of a type table, with one mistake')
S2 = 'AlolaTrainersSchool_2F'
out(S2, P, 'hall', 24, 12, inside('School'), 'a corridor of windows over the court')
door(S1, 'stairs', S2, 'stairs')
own(S2, P, 'WestClassroom', 'house', 13, 10, inside('School'), 'desks pushed aside for a fight')
own(S2, P, 'EastClassroom', 'house', 13, 10, inside('School'), 'paper garlands on every chair')
own(S2, P, 'StaffOffice', 'house', 13, 9, inside('School'), 'EMILY\'s desk behind a wall of exercise books')

P = 'Iki Town'
IK = 'AlolaIkiTown'
out(IK, P, 'town', 40, 32, drawn('Isle'), 'a square wooden stage with the guardian\'s yellow face, torches round it', (166, 60))
own(IK, P, 'HalasHouse', 'house', 15, 11, ROOMS, 'a wrestling ring of rope in the middle of the living room')
shared(IK, P, 'LetterHouse', 'TIMBER_HOUSE', 'an empty picture frame by the door')
shared(IK, P, 'EastHouse', 'TIMBER_HOUSE')
own(IK, P, 'NorthHouse', 'house', 9, 8, ROOMS, 'garlands drying on a string')

P = 'Mahalo Trail and Plank Bridge'
MT, PB = 'AlolaMahaloTrail', 'AlolaPlankBridge'
out(MT, P, 'wild place', 30, 34, drawn('Isle'), 'a dark wood where every bend has a stone lamp', (170, 26))
out(PB, P, 'wild place', 34, 16, drawn('Isle'), 'one long bridge of planks and rope over nothing', (200, 28))

P = 'Hau\'oli City'
HS, HB, HM = 'AlolaHauoliCity_ShoppingDistrict', 'AlolaHauoliCity_Beachfront', 'AlolaHauoliMarina'
out(HS, P, 'city', 60, 42, drawn('Hauoli'), 'pastel shops under palms, and a park of tall grass behind red gates', (0, 100))
out(HB, P, 'city', 48, 36, drawn('Beachfront'), 'a promenade with parasols and two ramps down into the sand', (60, 104))
out(HM, P, 'city', 38, 28, drawn('Marina'), 'the S.S. ANNE white at the pier, taller than the ferry hall', (10, 142))
shared(HM, P, 'FerryTerminal', 'FERRY_HALL')
center(HS, P)
shared(HS, P, 'TouristBureau', 'BUREAU', 'posters of all four islands and a wheel of numbers')
shared(HS, P, 'ApparelShop', 'APPAREL')
own(HS, P, 'Salon', 'mart', 11, 9, inside('Parlours'), 'a row of dryers and one very green PIKIPEK')
shared(HS, P, 'MalasadaShop', 'MALASADA')
MALL = own(HS, P, 'Mall', 'mart', 30, 20, inside('Mall'), 'a fountain between the shops, a stage for the RIDE show behind it')
own(MALL, P, 'BattleBuffet', 'hall', 20, 14, kalos('Cafe'), 'one table as long as the room, and nobody sharing')
own(HS, P, 'CityHall', 'hall', 17, 12, kalos('Office'), 'a DELIBIRD behind the wedding desk')
own(HS, P, 'IlimasHouse', 'house', 17, 12, inside('RoomsWhite'), 'everything white, a piano, a door to the pool')
shared(HS, P, 'PoliceStation', 'POLICE')
own(HS, P, 'PhotoClub', 'house', 13, 9, inside('TownRooms'), 'a painted beach on a roller, two lamps before it')

P = 'Route 2'
R2 = 'AlolaRoute2'
out(R2, P, 'route', 44, 70, drawn('Homes'), 'a road that climbs in steps, the sea always on its left', (14, 30))
center(R2, P)
motel(R2, P, (None, 'a guest who sells NEST BALLS from his suitcase', 'a table with two cups and a map of the islands', None))
own(R2, P, 'GolfHouse', 'house', 11, 8, inside('RoomsWhite'), 'golf cups on every shelf, and a photograph turned to the wall')
out('AlolaHauoliCemetery', 'Hau\'oli Cemetery', 'wild place', 42, 24, drawn('Memorial'), 'white stones in rows on a green terrace, each with a garland', (58, 76))
out('AlolaBerryFields', 'Berry Fields', 'wild place', 36, 22, drawn('Homes'), 'six square beds of berries and a cart with one wheel', (58, 54))
shared('AlolaBerryFields', 'Berry Fields', 'Farmhouse', 'TIMBER_HOUSE', 'baskets of berries up to the ceiling')

P = 'Verdant Cavern'
VC = 'AlolaVerdantCavern'
out(VC, P, 'cave', 46, 32, drawn('Cave'), 'three burrows round a hall with a hole in its roof and grass under it')
door(R2, 'verdant-cavern-door', VC, 'east-mouth')        # R2's cave door is at its top in the W, opposite the CENTER; the den's door at the N end of the cave
own(VC, P, 'TotemsDen', 'cave', 18, 14, drawn('Cave'), 'a stone stand in one beam of sun')

P = 'Route 3'
R3, R3S = 'AlolaRoute3', 'AlolaRoute3_Slope'
out(R3, P, 'route', 84, 32, drawn('Isle'), 'a cliff path with ledges, big shadows of birds going over it', (58, 22))
out(R3S, P, 'route', 24, 64, drawn('Isle'), 'a bridge over a gap at the bend, then stairs down through yellow grass', (142, 28))
P = 'Melemele Meadow'
MM = 'AlolaMelemeleMeadow'
out(MM, P, 'wild place', 40, 32, drawn('Meadow'), 'yellow flowers from wall to wall, and ORICORIO dancing in them')
door(R3, 'meadow-cave', MM, 'east-door')
P = 'Seaward Cave'
out('AlolaSeawardCave', P, 'cave', 34, 26, drawn('CaveSea'), 'ledges going down beside a stream to a bright hole')
door(MM, 'south-west-hole', 'AlolaSeawardCave', 'north-hole')
out('AlolaKalaeBay', 'Kala\'e Bay', 'coast', 36, 34, drawn('Shore'), 'a white cove nobody can see from the road', (208, 70))
door('AlolaSeawardCave', 'east-mouth', 'AlolaKalaeBay', 'cave-mouth')

P = 'Big Wave Beach'
BW = 'AlolaBigWaveBeach'
out(BW, P, 'coast', 32, 40, drawn('Shore'), 'a wave that stands up as high as a house behind two straw huts', (6, 170))
shared(BW, P, 'SurfShop', 'SURF_HUT')
own(BW, P, 'TutorsHut', 'mart', 9, 8, inside('Shop'), 'a hammock, and a teacher in it')
out('AlolaSandyCave', 'Sandy Cave', 'cave', 30, 22, drawn('CaveSand'), 'a floor of sand with the marks of the tide')
door(BW, 'sandy-cave-door', 'AlolaSandyCave', 'north-mouth')

P = 'Ten Carat Hill'
TC = 'AlolaTenCaratHill'
out(TC, P, 'cave', 38, 28, drawn('CaveRib'), 'crystals glinting in grey ribs of rock')
door(R1, 'ten-carat-hill-door', TC, 'mouth')
out(TC + '_WestLedge', P, 'wild place', 18, 14, drawn('CragMelemele'), 'a stand on a ledge, and the sea far below it')
door(TC, 'west-passage', TC + '_WestLedge', 'way-in')
out(TC + '_FarthestHollow', P, 'wild place', 34, 28, drawn('CragMelemele'), 'a crater like a bowl of long grass, sun in the middle')
door(TC, 'north-door', TC + '_FarthestHollow', 'south-door')

P = 'Melemele Sea'
MS = 'AlolaMelemeleSea'
out(MS, P, 'coast', 68, 42, drawn('StrandMelemele'), 'turquoise shallows, and black rocks standing in a ring', (92, 140))
out(MS + '_South', P, 'coast', 74, 26, drawn('Shore'), 'swimmers\' ropes with red floats', (160, 172))
out(MS + '_East', P, 'coast', 26, 68, drawn('StrandMelemele'), 'two islets, each with a single palm', (208, 104))
out(TC + '_UnderseaCave', 'Ten Carat Hill', 'cave', 16, 12, drawn('CaveRib'), 'blue light from the water below')
door(MS, 'undersea-door', TC + '_UnderseaCave', 'mouth')

P = 'Ruins of Conflict'
RC = 'AlolaRuinsOfConflict'
out(RC, P, 'cave', 17, 12, inside('Ruin'), 'a yellow line in the floor that follows you in')
door(PB, 'ruins-door', RC, 'mat')
door(RC, 'inner-door', room(RC + '_Inner', P, 'RUIN_INNER'), 'mat')
door(RC + '_Inner', 'altar-door', room(RC + '_Altar', P, 'RUIN_ALTAR'), 'mat')

grid(HS, 'right', HB, 122, 5, ASPHALT)
grid(HS, 'down', HM, 24, 4, PAVING)
grid(HM, 'down', BW, 14, 5)
grid(HB, 'right', SC, 126, 4)
grid(SC, 'right', R1, 126, 4)
grid(R1, 'down', OK, 171, 4)
grid(R1, 'up', IK, 184, 4)
grid(IK, 'up', MT, 183, 3)
grid(MT, 'right', PB, 35, 3)
grid(HS, 'up', R2, 34, 3)
grid(R2, 'right', 'AlolaHauoliCemetery', 86, 3)
grid(R2, 'right', 'AlolaBerryFields', 63, 3)
grid(R2, 'right', R3, 40, 3)
grid(R3, 'right', R3S, 38, 3)
grid(R3S, 'down', R1, 153, 3)
grid(OK, 'down', MS + '_South', 172, 10, SEA)
grid(HB, 'down', MS, 95, 10, SEA)
grid(MS, 'right', MS + '_South', 174, 6, SEA)
grid(MS + '_South', 'up', MS + '_East', 212, 14, SEA)
grid(MS + '_East', 'up', 'AlolaKalaeBay', 212, 14, SEA)

neck('ilimatest', HS, R2, 'a TAUROS across the N end of the shopping street')
neck('ilima', R2, R3, 'a striped barrier and a guide, past the CENTER')
neck('ilima', R3S, R1, 'the same barrier at the foot of the slope', 'south')
shut(R1, TC, 'hala', 'TAUROS or ROCK SMASH: rocks before the cave mouth')
shut(OK, MS + '_South', 'lana', 'LAPRAS or SURF')
shut(HB, MS, 'lana', 'LAPRAS or SURF')
shut('AlolaKalaeBay', MS + '_East', 'lana', 'LAPRAS or SURF')
shut(MS, TC + '_UnderseaCave', 'acerola', 'SHARPEDO: rocks in the water, all round the door')
shut(TC, TC + '_WestLedge', 'lusamine', 'MACHAMP or STRENGTH: a block in the passage')
shut(PB, RC, 'league', 'the door of the ruins, shut until the feast')

# ---------------------------------------------------------------- AKALA, the pink island

P = 'Heahea City'
HW, HE, HG = 'AlolaHeaheaCity', 'AlolaHeaheaCity_East', 'AlolaHeaheaCity_HotelGrounds'
out(HW, P, 'city', 56, 34, drawn('Heahea'), 'one long white waterfront, a palm in every planter', (0, 200))
out(HE, P, 'city', 60, 34, drawn('HeaheaEast'), 'towers of glass, and a white bridge going out over the sea', (56, 200))
out(HG, P, 'town', 22, 26, drawn('HeaheaEast'), 'a yellow and white tower round a blue lagoon', (0, 174))
shared(HW, P, 'FerryTerminal', 'FERRY_HALL')
shared(HW, P, 'TouristBureau', 'BUREAU', 'a woman who has a better name for everybody')
shared(HW, P, 'ApparelShop', 'APPAREL')
own(HW, P, 'Salon', 'mart', 11, 9, inside('Parlours'), 'three chairs that face the sea')
center(HW, P)
own(HE, P, 'DimensionalResearchLab', 'hall', 17, 12, inside('DimensionLab'), 'a white desk, and a lift with no buttons')
out(HE + '_DimensionalResearchLab_3F', P, 'hall', 17, 12, inside('DimensionLab'), 'BURNET\'s wall of screens, each with the same hole in the sky')
door(HE + '_DimensionalResearchLab', 'lift', HE + '_DimensionalResearchLab_3F', 'lift')
OB = own(HE, P, 'OfficeBlock', 'house', 15, 10, inside('TownRooms'), 'a board with three names and a surfboard for a bench')
for f, sheet, w, h, memo in (('2F', kalos('Office'), 15, 12, 'GAME FREAK: more drawings than wall'), ('3F', inside('TownRooms'), 15, 12, 'AETHER\'s white desks on the left, the surfing club\'s sand on the right')):
    n = HE + '_OfficeBlock_' + f
    out(n, P, 'house', w, h, sheet, memo)
door(OB, 'stairs', HE + '_OfficeBlock_2F', 'stairs-down')
door(HE + '_OfficeBlock_2F', 'stairs-up', HE + '_OfficeBlock_3F', 'stairs')
out(HG + '_TideSongHotel', P, 'hall', 22, 14, inside('Motel'), 'a lobby open to the lagoon, a lift, a bellhop behind a wall of cases')
door(HG, 'tide-song-hotel-door', HG + '_TideSongHotel')
for f, memo in (('2F', 'three doors, one with music behind it'), ('3F', 'an old man\'s suite with four chairs')):
    room(HG + '_TideSongHotel_' + f, P, 'GUEST_FLOOR', memo)
    door(HG + '_TideSongHotel', 'lift-' + f.lower(), HG + '_TideSongHotel_' + f, 'lift')

P = 'Heahea Beach'
HH = 'AlolaHeaheaBeach'
out(HH, P, 'coast', 46, 28, drawn('ShoreAkala'), 'pale sand, two huts, and a rack of boards stuck upright', (-46, 174))
shared(HH, P, 'SurfShop', 'SURF_HUT')
own(HH, P, 'TutorsHut', 'mart', 9, 8, inside('Shop'), 'photographs of every wave worth a name')

R4 = 'AlolaRoute4'
out(R4, 'Route 4', 'route', 46, 44, drawn('MeadowAkala'), 'terraces like a staircase for giants, grass in every hollow', (22, 156))
P = 'Pikachu Valley'
out('AlolaPikachuValley', P, 'wild place', 24, 22, drawn('MeadowAkala'), 'a camper painted like a PIKACHU, with two ears', (4, 134))
own('AlolaPikachuValley', P, 'Camper', 'house', 11, 7, ROOMS, 'yellow cushions, and a tail behind one of them')

P = 'Paniola Town'
PT = 'AlolaPaniolaTown'
out(PT, P, 'town', 44, 30, drawn('Ranch'), 'one brown street of false fronts, a hitching rail at each', (30, 126))
center(PT, P)
own(PT, P, 'Tavern', 'house', 17, 12, inside('PaniolaInside'), 'swing doors and a bar as long as the street')
farm(PT, P, 'KiawesFarmhouse', 'milk cans by the door, a big family table', 'a MAGMAR keeping the beds warm')
out(PT + '_EastYard', P, 'town', 16, 16, drawn('Ranch'), 'a yard behind a high fence, a hay cart in it', (74, 132))

P = 'Paniola Ranch'
PR = 'AlolaPaniolaRanch'
out(PR, P, 'wild place', 76, 40, drawn('Ranch'), 'white rails to the horizon, and TAUROS running along them', (30, 86))
own(PR, P, 'Nursery', 'house', 17, 12, inside('PaniolaInside'), 'a barn full of straw, a glass box with one EGG in it')

P = 'Route 5'
R5, R5N = 'AlolaRoute5', 'AlolaRoute5_North'
out(R5, P, 'route', 62, 42, drawn('MeadowAkala'), 'ponds under dark trees, a black shelf of old lava on the right', (34, 44))
center(R5, P)
out(R5N, P, 'route', 46, 30, drawn('MeadowAkala'), 'grey ledges with dens in them, one above another', (0, 52))

P = 'Brooklet Hill'
BR = 'AlolaBrookletHill'
out(BR, P, 'wild place', 42, 32, drawn('Falls'), 'a wooden bridge over the first pond, rain rings on the water', (28, 0))
out(BR + '_MiddlePond', P, 'wild place', 42, 32, drawn('Falls'), 'a long pier, a low waterfall at its end', (14, 32))
out(BR + '_LowPond', P, 'wild place', 42, 32, drawn('Falls'), 'the widest pond, reeds standing in it like a fence', (0, 64))
out(BR + '_TotemsDen', P, 'wild place', 34, 28, drawn('Falls'), 'a round pool at the foot of the cliffs, open to the sea', (4, 96))
door(R5, 'brooklet-hill-door', BR, 'east-mouth')

R6 = 'AlolaRoute6'
out(R6, 'Route 6', 'route', 28, 74, drawn('Ranch'), 'a road drawn with a ruler', (90, 126))

P = 'Royal Avenue'
RA = 'AlolaRoyalAvenue'
out(RA, P, 'town', 72, 40, drawn('Royal'), 'a huge dark dome over a ring of pink flowers', (118, 140))
center(RA, P)
DM = own(RA, P, 'BattleRoyalDome', 'hall', 28, 18, inside('Royaldome'), 'red carpet, four statues with their fists up')
own(DM, P, 'Ring', 'hall', 24, 20, inside('Royaldome'), 'a ring with four corners and lamps the size of cars')
own(RA, P, 'ThriftyMegamart', 'mart', 26, 18, inside('Megamart'), 'six aisles and a DRIFLOON tied to the till')
shared(RA, P, 'MalasadaShop', 'MALASADA')
own(RA, P, 'FanClub', 'house', 11, 8, ROOMS, 'a chairman with too many cushions')

R7 = 'AlolaRoute7'
out(R7, 'Route 7', 'route', 62, 46, drawn('Lava'), 'steam over black rock, a yellow beach under it, an islet with a pool', (160, 94))
P = 'Wela Volcano Park'
WV = 'AlolaWelaVolcanoPark'
out(WV, P, 'wild place', 50, 40, drawn('LavaAkalaAsh'), 'wooden rails that wind up a black cone', (110, 86))
out(WV + '_Cave', P, 'cave', 34, 24, drawn('LavaAkalaAsh'), 'cracks in the floor that glow red')
out(WV + '_UpperSlope', P, 'wild place', 44, 36, drawn('LavaAkalaAsh'), 'red-brown grass, and ledges that run down both sides like a slide')
out(WV + '_TotemsDen', P, 'wild place', 24, 20, drawn('LavaAkalaAsh'), 'a stone dance floor above the lava')
door(WV, 'cave-mouth', WV + '_Cave', 'lower-mouth')
door(WV + '_Cave', 'upper-mouth', WV + '_UpperSlope', 'cave-mouth')
door(WV + '_UpperSlope', 'crater-gate', WV + '_TotemsDen', 'gate')

P = 'Dividing Peak Tunnel'
DP = 'AlolaDividingPeakTunnel'
out(DP, P, 'cave', 24, 36, drawn('Tunnel'), 'a straight road through a mountain, lamps on both sides')
door(R7, 'tunnel-door', DP, 'south-mouth')

P = 'Route 8'
R8, R8W = 'AlolaRoute8', 'AlolaRoute8_West'
out(R8, P, 'route', 78, 26, drawn('CoastRoad'), 'a coast road with a white rail, nothing but air beyond it', (40, 0))
out(R8W, P, 'route', 40, 52, drawn('CoastRoad'), 'a headland of black pools where a WIMPOD runs from you', (0, 0))
door(DP, 'north-mouth', R8, 'tunnel-door')
center(R8W, P)
shared(R8, P, 'AetherTrailer', 'TRAILER')
own(R8, P, 'FossilRestorationCenter', 'house', 13, 9, kalos('Laboratory'), 'a white caravan, one machine and half a monster')
motel(R8W, P, ('GLADION\'s room: a bed never slept in', 'LOOKER\'s table: a lamp, a file, cold tea', None, None))

P = 'Lush Jungle'
LJ = 'AlolaLushJungle'
out(LJ + '_South', P, 'wild place', 36, 30, drawn('Jungle'), 'a crossing of four paths under leaves as big as doors', (34, 30))
out(LJ + '_North', P, 'wild place', 36, 30, drawn('Jungle'), 'a mossy rock that smells of spring', (34, 0))
out(LJ + '_West', P, 'wild place', 34, 34, drawn('Jungle'), 'a hollow log one can walk through', (0, 20))
out(LJ + '_East', P, 'wild place', 34, 34, drawn('Jungle'), 'a clearing with a cooking fire and a great pot', (70, 26))
out(LJ + '_Cave', P, 'cave', 18, 14, drawn('Cave'), 'roots hanging through the roof')
door(R5N, 'jungle-gate', LJ + '_South', 'south-gate')
door(LJ + '_North', 'log', LJ + '_West', 'log')
door(LJ + '_East', 'cave-mouth', LJ + '_Cave', 'west-mouth')
door(LJ + '_Cave', 'east-mouth', R8, 'jungle-ledge')

P = 'Diglett\'s Tunnel'
DT = 'AlolaDiglettsTunnel'
out(DT, P, 'cave', 46, 26, drawn('Tunnel'), 'props and lamps, and a wheelbarrow with a DIGLETT in it')
out(DT + '_LowerLoop', P, 'cave', 46, 26, drawn('Tunnel'), 'thirty holes in one floor')
door(HW, 'digletts-tunnel-door', DT, 'north-mouth')
door(DT, 'stairs', DT + '_LowerLoop', 'stairs')

R9 = 'AlolaRoute9'
out(R9, 'Route 9', 'route', 36, 24, drawn('ShoreAkala'), 'a short road, a beach the size of a towel', (46, 30))
door(DT + '_LowerLoop', 'south-mouth', R9, 'tunnel-door')
shared(R9, 'Route 9', 'PoliceStation', 'POLICE', 'an officer who is not quite himself')

P = 'Konikoni City'
KC = 'AlolaKonikoniCity'
KL = KC + '_LighthousePoint'
out(KC, P, 'city', 46, 46, drawn('Konikoni'), 'lanterns over a market street, red and gold awnings on both sides', (0, 2))
out(KL, P, 'town', 24, 16, drawn('MarinaAkala'), 'a white lighthouse on a rock, one bench behind it', (6, -14))
center(KC, P)
OS = own(KC, P, 'OliviasShop', 'mart', 13, 10, inside('Mall'), 'raw stones under glass, a PROBOPASS at the till')
own(OS, P, '2F', 'house', 11, 8, inside('RoomsWhite'), 'a bedroom with a bed of pink crystal')
KR = own(KC, P, 'Restaurant', 'house', 17, 12, inside('Parlours'), 'an open kitchen, smoke and garlic')
own(KR, P, '2F', 'house', 11, 8, inside('RoomsSea'), 'the family\'s room, recipes pinned to the beams')
own(KC, P, 'LanasHouse', 'house', 9, 8, inside('RoomsSea'), 'nets, floats, and two small sisters')
own(KC, P, 'MachineShop', 'mart', 11, 8, inside('Mall'), 'discs in every colour on a string')
own(KC, P, 'Salon', 'mart', 11, 9, inside('Parlours'), 'incense, and a chair for a DUGTRIO')
own(KC, P, 'PhotoClub', 'house', 13, 9, inside('TownRooms'), 'a painted temple on a roller, two lamps before it')
own(KL, P, 'Lighthouse', 'house', 11, 10, inside('RoomsSea'), 'a round room, and a stair that ends at the lamp')
door(DT + '_LowerLoop', 'west-hole', KL, 'tunnel-hole')

out('AlolaMemorialHill', 'Memorial Hill', 'wild place', 46, 36, drawn('MemorialAkala'), 'mossy stones up a hill in green half light', (82, 22))
AO = 'AlolaAkalaOutskirts'
out(AO, 'Akala Outskirts', 'wild place', 34, 42, drawn('MeadowAkala'), 'a headland of long grass, two anglers at its edge', (128, 8))
P = 'Ruins of Life'
RL = 'AlolaRuinsOfLife'
out(RL, P, 'wild place', 26, 18, drawn('Shrine'), 'a flat stone court before a pink door', (132, -10))
door(RL, 'ruins-door', room(RL + '_Inner', P, 'RUIN_INNER', 'blocks to push, and a pink line under them'), 'mat')
door(RL + '_Inner', 'altar-door', room(RL + '_Altar', P, 'RUIN_ALTAR'), 'mat')

P = 'Hano Grand Resort'
HR = 'AlolaHanoGrandResort'
out(HR, P, 'town', 46, 34, drawn('Resort'), 'white villas on stilts and pools that run into one another', (116, 202))
own(HR, P, 'Lobby', 'hall', 30, 16, inside('Motel'), 'a round desk in a sea of cream marble')
out('AlolaHanoBeach', 'Hano Beach', 'coast', 66, 44, drawn('ShoreAkala'), 'a golden crescent with pink parasols, one islet out in the bay', (162, 204))

grid(HW, 'right', HE, 214, 5, ASPHALT)
grid(HW, 'up', HG, 8, 4, PAVING)
grid(HG, 'left', HH, 192, 5)
grid(HW, 'up', R4, 40, 4)
grid(HE, 'up', R6, 101, 3)
grid(HE, 'right', HR, 214, 3, PAVING)
grid(HR, 'right', 'AlolaHanoBeach', 218, 4)
grid(R4, 'up', 'AlolaPikachuValley', 24, 3)
grid(R4, 'up', PT, 48, 4)
grid(PT, 'up', PR, 52, 4)
grid(PR, 'up', R5, 60, 4)
grid(PR, 'down', R6, 101, 3)
grid(R6, 'left', PT + '_EastYard', 138, 3)
grid(R6, 'right', RA, 156, 4)
grid(RA, 'up', R7, 166, 4)
grid(R7, 'left', WV, 108, 3, DIRT)
grid(R8W, 'right', R8, 12, 4, ASPHALT)
grid(R8W, 'down', R5N, 16, 4)
grid(LJ + '_South', 'up', LJ + '_North', 50, 3, DIRT)
grid(LJ + '_South', 'left', LJ + '_West', 40, 3, DIRT)
grid(LJ + '_South', 'right', LJ + '_East', 42, 3, DIRT)
grid(BR, 'down', BR + '_MiddlePond', 38, 4)
grid(BR + '_MiddlePond', 'down', BR + '_LowPond', 24, 4)
grid(BR + '_LowPond', 'down', BR + '_TotemsDen', 18, 4)
grid(R9, 'left', KC, 38, 3)
grid(R9, 'right', 'AlolaMemorialHill', 40, 3)
grid('AlolaMemorialHill', 'right', AO, 38, 3)
grid(AO, 'up', RL, 143, 3)
grid(KC, 'up', KL, 14, 2, PAVING)

neck('lana', PR, R6, 'three SUDOWOODO, one beside another')
neck('lana', HE, R6, 'a man and his STOUTLAND in the street', 'street')
neck('kiawe', R7, 'tunnel-door', 'a barrier and a guide before the tunnel', width=3)
neck('mallow', HW, 'digletts-tunnel-door', 'OLIVIA in the tunnel door', width=1)
neck('plumeria1', AO, RL, 'PLUMERIA and two grunts on the path')
neck('olivia', HE, HR, 'the porter\'s gate on the bridge')
shut(LJ + '_Cave', R8, 'lusamine', 'MACHAMP or STRENGTH: a block in the cave')
shut(DT + '_LowerLoop', KL, 'lusamine', 'MACHAMP or STRENGTH: a block before the west hole')

# ---------------------------------------------------------------- AETHER PARADISE, white, in the middle of the sea

P = 'Aether Paradise'
AE = 'AlolaAetherParadise'
AF, AQ, AH, AC, AB, CO = [AE + '_' + n for n in ('FrontDock', 'WorksQuay', '1F', 'ConservationArea', 'B2F', 'Court')]
out(AF, P, 'hall', 45, 22, inside('Aether'), 'two white ships inside a building')
out(AQ, P, 'hall', 34, 20, inside('AetherLab'), 'crates in the dark, yellow stripes round a goods lift')
out(AH, P, 'hall', 45, 26, inside('Aether'), 'a round white hall with a lift like a glass flower in the middle')
out(AC, P, 'hall', 45, 36, inside('GlassPark'), 'a park under a glass roof, walkways over a pond')
out(AB, P, 'hall', 45, 12, inside('AetherLab'), 'a steel corridor, three cameras')
own(AB, P, 'LabA', 'hall', 15, 12, inside('AetherLab'), 'a tank with the outline of something that is gone')
own(AB, P, 'LabB', 'hall', 15, 12, inside('AetherLab'), 'a map of the sky with holes in it')
out(CO, P, 'town', 60, 44, drawn('AetherCourt'), 'white paving, a pool of light, and a mansion at the end of it')
out(AE + '_RearLawns', P, 'town', 60, 18, drawn('AetherCourt'), 'lawns cut in curves behind a rail, the sea beyond')
door(AF, 'front-lift', AH, 'front-lift')
door(AH, 'upper-lift', AC, 'lift')
door(AF, 'shutter', AQ, 'shutter')
door(AQ, 'goods-lift', AB, 'goods-lift')
door(AB, 'front-lift', AH, 'lower-lift')
door(AH, 'north-door', CO, 'south-gate')
door(AH, 'south-west-door', AE + '_RearLawns', 'west-door')
door(AH, 'south-east-door', AE + '_RearLawns', 'east-door')
LM = AE + '_Mansion'
out(LM, P, 'hall', 24, 14, inside('Mansion'), 'twin stairs, and a portrait with one figure painted out')
door(CO, 'mansion-door', LM)
own(LM, P, 'LusaminesRoom', 'house', 15, 12, inside('Mansion'), 'gold lamps, a bed with curtains, a mirror as big as a door')
out(LM + '_PreservationRoom', P, 'hall', 24, 20, inside('Mansion'), 'a black cold hall, and clear cases in rows with something in each')
door(LM + '_LusaminesRoom', 'warp', LM + '_PreservationRoom', 'warp')

neck('faba1', AQ, 'goods-lift', 'FABA before the goods lift', width=2)
neck('faba1', AQ, 'shutter', 'the steel shutter to the front dock', 'shutter', width=3)
neck('faba1', AF, 'shutter', 'the same shutter from the front dock', 'shutter', width=1)
neck('faba1', AH, 'lower-lift', 'the lift does not go down for you', 'lift', width=1)
neck('faba2', AH, 'north-door', 'the N door of the hall, locked by FABA', width=2)
neck('faba2', AH, 'south-west-door', 'the same lock', 'lawn-west', width=1)
neck('faba2', AH, 'south-east-door', 'the same lock', 'lawn-east', width=1)
neck('guzma3', CO, 'mansion-door', 'GUZMA on the steps', width=1)
neck('squad2', LM, 'lusamines-room-door', 'the RECON SQUAD before her door', width=1)

# ---------------------------------------------------------------- ULA'ULA, the red island

P = 'Malie City'
MC, MP = 'AlolaMalieCity', 'AlolaMalieCity_Pier'
out(MC, P, 'city', 66, 44, drawn('Malie'), 'turned-up roofs, paper lanterns, and black and white signs set in the paving', (200, 60))
out(MP, P, 'city', 38, 24, drawn('MarinaUlaula'), 'a causeway out to the ferry, a small boat dark at its end', (266, 70))
shared(MP, P, 'FerryTerminal', 'FERRY_HALL')
center(MC, P)
shared(MC, P, 'ApparelShop', 'APPAREL')
own(MC, P, 'Salon', 'mart', 11, 9, inside('Parlours'), 'fans on the wall, a bowl of combs')
own(MC, P, 'SushiHighRoller', 'house', 15, 10, kalos('Cafe'), 'plates that go round on a little river')
shared(MC, P, 'MalasadaShop', 'MALASADA')
ML = own(MC, P, 'Library', 'hall', 22, 14, inside('EasternRooms'), 'shelves so tall that each has its ladder')
own(ML, P, '2F', 'hall', 22, 14, inside('EasternRooms'), 'one old book in a case of its own')
MK = own(MC, P, 'CommunityCenter', 'hall', 17, 12, inside('EasternRooms'), 'a drum on a stand, a class of old people around it')
own(MK, P, 'BackRoom', 'house', 11, 8, inside('EasternRooms'), 'a stall behind a curtain')
own(MC, P, 'KantonianGym', 'gym', 15, 22, inside('KantoGym'), 'waste bins in rows, a door with two locks')
P = 'Malie Garden'
MG = 'AlolaMalieGarden'
out(MG, P, 'wild place', 48, 42, drawn('Garden'), 'red bridges to an island with a pine on it', (222, 18))
own(MG, P, 'TeaHouse', 'house', 13, 9, inside('TeaRooms'), 'mats, a paper wall, and the pond behind it')
own(MG, P, 'Tower', 'house', 11, 10, inside('TeaRooms'), 'a stair round a red pillar')
P = 'Outer Cape'
OC = 'AlolaOuterCape'
out(OC, P, 'wild place', 32, 32, drawn('OuterCape'), 'bales of crushed scrap on a green cape', (190, 28))
own(OC, P, 'RecyclingPlant', 'hall', 24, 16, inside('Recycling'), 'a belt that carries rubbish past a row of happy GRIMER')

R10 = 'AlolaRoute10'
out(R10, 'Route 10', 'route', 62, 26, drawn('Crag'), 'a bus stop with a roof of its own, SKARMORY on it', (138, 66))
P = 'Mount Hokulani'
HK, HT = 'AlolaMountHokulani', 'AlolaMountHokulani_Top'
out(HK, P, 'route', 46, 56, drawn('Crag'), 'a road with five hairpins, the last one in the clouds', (138, 10))
out(HT, P, 'town', 34, 24, drawn('Crag'), 'a blue dome against the stars', (144, -14))
center(HT, P)
P = 'Hokulani Observatory'
HO = 'AlolaHokulaniObservatory'
out(HO, P, 'hall', 22, 14, inside('Stargaze'), 'a rock from space on a stand')
door(HT, 'observatory-door', HO)
own(HO, P, 'Corridor', 'hall', 22, 10, inside('Stargaze'), 'blue lamps in the floor')
own(HO + '_Corridor', P, 'Dome', 'hall', 24, 20, inside('Stardome'), 'a telescope one could live in')
own(HO + '_Corridor', P, 'MachineRoom', 'hall', 15, 12, inside('Stargaze'), 'a machine made of five other machines')
out(HO + '_Yard', P, 'town', 24, 16, drawn('Crag'), 'a fenced lawn with four puzzles laid in the ground')
door(HO, 'yard-door', HO + '_Yard', 'way-in')

R11, R12 = 'AlolaRoute11', 'AlolaRoute12'
out(R11, 'Route 11', 'route', 62, 26, drawn('Garden'), 'a tunnel of bamboo, green on both sides', (200, 104))
out(R12, 'Route 12', 'route', 46, 76, drawn('Rust'), 'orange rock and wrecked cars, red dust on all of it', (262, 108))
P = 'Blush Mountain'
BM = 'AlolaBlushMountain'
out(BM, P, 'wild place', 38, 26, drawn('Rust'), 'pipes and steam on red rock, CHARJABUG on the wires', (224, 130))
own(BM, P, 'PowerStation', 'hall', 28, 18, inside('Turbines'), 'three turbines that turn by the breath of the mountain')
P = 'Secluded Shore'
SS = 'AlolaSecludedShore'
out(SS, P, 'coast', 44, 26, drawn('Strand'), 'a pale cove under orange cliffs, a man and his SLOWPOKE the only ones there', (238, 184))
P = 'Ula\'ula Beach'
UB = 'AlolaUlaulaBeach'
out(UB, P, 'coast', 48, 26, drawn('Strand'), 'orange cliffs, surf huts and a rack of boards, one wave along the whole of it', (282, 184))
shared(UB, P, 'SurfShop', 'SURF_HUT')
own(UB, P, 'TutorsHut', 'mart', 9, 8, inside('Shop'), 'a wheel of prizes')

P = 'Route 13'
R13 = 'AlolaRoute13'
out(R13, P, 'route', 74, 28, drawn('Cape'), 'a cove with one parked truck and a motel sign that buzzes', (188, 156))
motel(R13, P, ('LOOKER\'s last room: string across a map', None, 'a hiker\'s boots full of sand', None))
P = 'Haina Desert'
HD = 'AlolaHainaDesert'
SAND_ROOMS = {'': 'half-buried pillars, and two stones on the north heap', '_Second': 'a wind that rubs out your steps, one stone on the east heap',
              '_Third': 'a dune with a doorway in it, four stones on the north heap', '_Fourth': 'a ring of pillars, three stones on the east heap'}
for k, memo in SAND_ROOMS.items():
    out(HD + k, P, 'wild place', 32, 24, drawn('Desert'), memo)
out(HD + '_WestHollow', P, 'wild place', 20, 16, drawn('Desert'), 'something fallen from the sky in a black ring')
out(HD + '_SouthHollow', P, 'wild place', 20, 16, drawn('Desert'), 'a caravan the sand has eaten')
out(HD + '_EastHollow', P, 'wild place', 22, 16, drawn('Desert'), 'a stand of violet stone out of the wind')
door(R13, 'desert-gate', HD, 'south')
door(HD, 'north', HD + '_Second', 'south')
door(HD + '_Second', 'east', HD + '_Third', 'west')
door(HD + '_Third', 'north', HD + '_Fourth', 'south')
door(HD + '_Fourth', 'east', HD + '_EastHollow', 'west')
door(HD + '_Fourth', 'west', HD + '_WestHollow', 'east')
door(HD + '_Third', 'south', HD + '_SouthHollow', 'north')
door(HD, 'east', HD, 'west')                       # the wrong sides: one walks out on the right and in again on the left
door(HD + '_Second', 'north', HD + '_Second', 'west')
P = 'Ruins of Abundance'
RB = 'AlolaRuinsOfAbundance'
out(RB, P, 'cave', 22, 18, inside('Ruin'), 'a hall half full of sand, a red line under it')
door(HD + '_Fourth', 'north', RB, 'mat')
door(RB, 'inner-door', room(RB + '_Inner', P, 'RUIN_INNER'), 'mat')
door(RB + '_Inner', 'altar-door', room(RB + '_Altar', P, 'RUIN_ALTAR'), 'mat')

P = 'Tapu Village'
TV = 'AlolaTapuVillage'
out(TV, P, 'town', 46, 30, drawn('Waste'), 'square foundations with nothing on them, snow on the mountain behind', (142, 154))
center(TV, P)
own(TV, P, 'WestHouse', 'house', 11, 9, inside('RoomsSea'), 'a map of the village as it was')
own(TV, P, 'EastHouse', 'house', 9, 8, inside('RoomsSea'), 'straw mats, paper screens and a window full of grey sea')
out('AlolaRoute14', 'Route 14', 'route', 46, 26, drawn('Waste'), 'black sand, grey sea, a trolley on its side', (138, 184))
P = 'Thrifty Megamart ruin'
TM = 'AlolaThriftyMegamart'
out(TM, P, 'hall', 30, 20, inside('Deadmart'), 'six dead aisles, and one trolley that moves')
door('AlolaRoute14', 'megamart-door', TM)
own(TM, P, 'BackRoom', 'house', 15, 11, inside('Deadmart'), 'pictures of PIKACHU from wall to wall')

R15, R16 = 'AlolaRoute15', 'AlolaRoute16'
out(R15, 'Route 15', 'route', 80, 44, drawn('Headland'), 'green islets in a ring of rocks, a white house on the far shore', (62, 140))
P = 'Aether House'
YA = 'AlolaAetherHouse'
out(YA, P, 'town', 34, 32, drawn('Headland'), 'a white house with teal eaves and a swing before it', (94, 108))
YH = own(YA, P, 'Hall', 'house', 22, 12, inside('AetherHome'), 'low tables, crayons, a drawing of ACEROLA with a crown')
own(YH, P, 'Kitchen', 'house', 11, 8, inside('AetherHome'), 'one big pot and nine small bowls')
own(YH, P, 'AcerolasRoom', 'house', 11, 8, inside('AetherHome'), 'a family tree with its top in gold')
own(YH, P, 'BackRoom', 'house', 11, 8, inside('AetherHome'), 'two small beds and a basket for a YUNGOOS')
P = 'Route 16'
out(R16, P, 'route', 40, 50, drawn('Headland'), 'a road up out of the rain mist to a white trailer', (54, 90))
center(R16, P)
shared(R16, P, 'AetherTrailer', 'TRAILER', 'jars and lamps, and a chair for visitors')
P = 'Ula\'ula Meadow'
UM = 'AlolaUlaulaMeadow'
out(UM, P, 'wild place', 46, 34, drawn('MeadowUlaula'), 'boardwalks on two heights over red flowers', (48, 56))
P = 'The lake of the Sunne or Moone'
LK = 'AlolaLakeOfTheMoone'
out(LK, P, 'coast', 42, 40, drawn('Altar'), 'a stone temple in the middle of dark still water', (94, 46))
out(LK + '_Temple', P, 'cave', 15, 12, inside('Ruin'), 'a tablet about the beast that ate the light')
door(LK, 'temple-door', LK + '_Temple')
own(LK + '_Temple', P, 'UpperRoom', 'cave', 15, 12, inside('Ruin'), 'moon and sun cut into one stone')
out(LK + '_Pedestal', P, 'wild place', 22, 14, drawn('Altar'), 'an open stand with the whole lake under it')
door(LK + '_Temple_UpperRoom', 'pedestal-door', LK + '_Pedestal', 'way-in')

P = 'Route 17'
R17 = 'AlolaRoute17'
out(R17, P, 'route', 46, 44, drawn('Rain'), 'a high painted wall at the end of a road in the rain', (44, 12))
own(R17, P, 'PoliceBox', 'house', 11, 9, kalos('Office'), 'a sofa, a television, and more A-MEOWTH than chairs')
P = 'Po Town'
PO = 'AlolaPoTown'
out(PO, P, 'town', 46, 46, drawn('Po'), 'a rich street gone bad: paint on the walls, junk across the road, no water in the pool', (44, -34))
own(PO, P, 'PokemonCenter', 'house', 15, 10, inside('Shadycenter'), 'the nurse\'s desk, two grunts behind it, no lights')
own(PO, P, 'WreckedHouse', 'house', 11, 9, inside('Shadyhouse'), 'a front door and a hole in the wall across from it')
P = 'Shady House'
SH = 'AlolaShadyHouse'
out(SH, P, 'hall', 30, 18, inside('Shadyhouse'), 'a chandelier on the floor and a stair broken in two')
door(PO, 'shady-house-door', SH)
own(SH, P, 'NorthWestRoom', 'house', 11, 8, inside('Shadyrooms'), 'a note on a dart board')
own(SH, P, 'Kitchen', 'house', 11, 8, inside('Shadyrooms'), 'forty empty cans of cocoa')
own(SH, P, 'Bedroom', 'house', 11, 8, inside('Shadyrooms'), 'three beds and one pillow')
SU = SH + '_2F'
out(SU, P, 'hall', 30, 10, inside('Shadyhouse'), 'a corridor with its carpet torn off')
door(SH, 'stairs', SU, 'stairs')
own(SU, P, 'SouthWestRoom', 'house', 11, 8, inside('Shadyrooms'), 'a poster with one POKéMON kissed on the nose')
own(SU, P, 'Bedroom', 'house', 11, 8, inside('Shadyrooms'), 'a chest under a heap of black shirts')
own(SU, P, 'MonitorRoom', 'house', 11, 8, inside('Shadyrooms'), 'a wall of televisions, all showing rain')
own(SU, P, 'Balcony', 'town', 20, 8, drawn('Po'), 'a grunt with one question, and the street below')
own(SU + '_Balcony', P, 'GuzmasRoom', 'house', 22, 12, inside('Shadyrooms'), 'a throne of junk under purple light')

P = 'Mount Lanakila'
LA = 'AlolaMountLanakila'
out(LA, P, 'wild place', 28, 20, drawn('Slope'), 'a crane lift, and the first snow', (10, 34))
out(LA + '_Mountainside', P, 'wild place', 48, 34, drawn('Peak'), 'brown rock turning white as you climb', (0, 0))
out(LA + '_Cave', P, 'cave', 76, 42, drawn('IceCave'), 'pillars of blue ice, an icy rock among them')
out(LA + '_WestCave', P, 'cave', 24, 16, drawn('IceCave'), 'a frozen fall one can see the lights through')
out(LA + '_MidPoint', P, 'wild place', 32, 18, drawn('Peak'), 'a shelf in the wind with all four islands below')
out(LA + '_Crater', P, 'wild place', 24, 20, drawn('LavaAkalaAsh'), 'a black bowl, and something lying across the path that takes the light')
out(LA + '_OuterLedge', P, 'wild place', 24, 18, drawn('Peak'), 'a ledge behind the mountain where the sun comes back', (34, 10))
out(LA + '_HighMountainside', P, 'wild place', 34, 30, drawn('Peak'), 'deep snow, and flags beginning', (0, 0))
AT[LA + '_HighMountainside'], AT[LA + '_OuterLedge'], AT[LA + '_Plaza'] = (0, 100), (34, 110), (0, 74)
door(TV, 'lanakila-lift', LA, 'lift')
door(LA + '_Mountainside', 'cave-mouth', LA + '_Cave', 'lower-mouth')
door(LA + '_Cave', 'west-hole', LA + '_WestCave', 'east-hole')
door(LA + '_Cave', 'upper-mouth', LA + '_MidPoint', 'cave-mouth')
door(LA + '_MidPoint', 'crater-path', LA + '_Crater', 'way-in')
door(LA + '_Crater', 'summit-path', LA + '_OuterLedge', 'crater-path')
P = 'Pokemon League'
PL = 'AlolaPokemonLeague'
out(LA + '_Plaza', P, 'town', 36, 26, drawn('Peak'), 'a stair lined with flags up to a white and blue gate', (0, 74))
center(LA + '_Plaza', P)
out(PL, P, 'hall', 22, 16, inside('Summit'), 'glass walls with the snow behind them')
door(LA + '_Plaza', 'league-door', PL)
own(PL, P, 'Hub', 'hall', 24, 18, inside('Summit'), 'a round room, four doors, a disc of light in the middle')
for n, memo in (('Steel', 'cogs turning behind polished plates'), ('Rock', 'a hall of pink crystal'), ('Ghost', 'a deep violet hall, candles that burn sideways'),
                ('Flying', 'a platform so high that clouds go by')):         # four seats, those of US/UM: HALA's wooden ring of S/M is MOLAYNE's steel here
    own(PL + '_Hub', P, n + 'Chamber', 'gym', 15, 16, inside('Fourhalls'), memo)
out(PL + '_Hub_ThroneRoom', P, 'gym', 24, 22, inside('Skythrone'), 'five bright lanes that rise to a round dais with a throne, a yellow sky behind it')
door(PL + '_Hub', 'throne-disc', PL + '_Hub_ThroneRoom')
own(PL + '_Hub_ThroneRoom', P, 'HallOfFame', 'hall', 15, 12, kalos('League'), 'a machine that remembers')

grid(MC, 'right', MP, 80, 4, PAVING)
grid(MC, 'up', MG, 240, 4, PAVING)
grid(MC, 'up', OC, 207, 3)
grid(MC, 'left', R10, 76, 3)
grid(MC, 'down', R11, 230, 3)
grid(R10, 'up', HK, 152, 4)
grid(HK, 'up', HT, 160, 4)
grid(R11, 'right', R12, 115, 3)
grid(R12, 'left', BM, 140, 3)
grid(R12, 'left', R13, 168, 3)
grid(R12, 'down', SS, 268, 4)
grid(R12, 'down', UB, 292, 4)
grid(R13, 'left', TV, 168, 4)
grid(TV, 'down', 'AlolaRoute14', 160, 4)
grid(TV, 'left', R15, 162, 3)
grid(R15, 'up', YA, 108, 4)
grid(R15, 'up', R16, 72, 3, SEA)
grid(YA, 'left', R16, 111, 3)
grid(R16, 'up', UM, 70, 4)
grid(UM, 'right', LK, 68, 3)
grid(UM, 'up', R17, 64, 4)
grid(R17, 'up', PO, 64, 2, PAVING)
grid(LA, 'up', LA + '_Mountainside', 20, 4, SNOW)
grid(LA + '_HighMountainside', 'right', LA + '_OuterLedge', 116, 3, SNOW)
grid(LA + '_HighMountainside', 'up', LA + '_Plaza', 14, 4, SNOW)

neck('garden', MC, R10, 'the bus across the west gate')
neck('sophocles', MC, R11, 'a trial barrier and a guide in the south gate')
neck('guzma1', R11, R12, 'the captain\'s gate, its bar gone')
neck('mudsdale', R12, R13, 'loose rubble across the road')
neck('mudsdale', R12, BM, 'the same rubble on the mountain road', 'blush')
neck('acerola', TV, R15, 'a trial barrier and a guide on the west path')
neck('acerola', R13, 'desert-gate', 'a guide in the desert gate', 'desert', width=2)
neck('plumeria2', YA, R16, 'two grunts on the path behind the house')
neck('plumeria2', R15, R16, 'a grunt on a raft in the only gap of the rocks', 'raft')
neck('podoor', R17, PO, 'the iron door in the wall')
neck('guzma2', YH, 'back-room-door', 'the locked door of the back room', width=1)
neck('hapu', TV, 'lanakila-lift', 'the lift cage, shut', width=2)
neck('crater', LA + '_Crater', 'summit-path', 'NECROZMA across the path', width=3)
shut(HD + '_Fourth', HD + '_WestHollow', 'mudsdale', 'MUDSDALE: rubble')
shut(HD + '_Third', HD + '_SouthHollow', 'mudsdale', 'MUDSDALE: rubble')

# ---------------------------------------------------------------- PONI, the purple island

P = 'Seafolk Village'
SV = 'AlolaSeafolkVillage'
out(SV, P, 'town', 62, 42, drawn('Seafolk'), 'a village of boats shaped like fish, tied to a fan of piers', (0, 100))
shared(SV, P, 'PokemonCenter', 'CENTER', 'the same room as everywhere, on purpose: its boat is a thing of the map outside')
own(SV, P, 'HuntailBoat', 'house', 13, 9, inside('Boats'), 'a trader\'s hold, a stone wing hanging from the beams')
SB = own(SV, P, 'SteelixBoat', 'house', 17, 11, inside('Boats'), 'noodles by the metre, steam on the round windows')
own(SB, P, 'RearDeck', 'town', 13, 9, drawn('Seafolk'), 'a hole in the deck to fish through')
own(SV, P, 'WhiscashBoat', 'house', 15, 11, inside('Boats'), 'paint on the floor, the walls, the ceiling and MINA')
own(SV, P, 'BoatBuildersWorkshop', 'house', 13, 10, inside('Boatyard'), 'a hull half built, and something round and small asleep under a sheet')
P = 'Poni Wilds'
PW = 'AlolaPoniWilds'
out(PW, P, 'wild place', 88, 44, drawn('Breaker'), 'violet rock and a road nobody has mended, the sea below', (0, 56))
P = 'Poni Beach'
PN = 'AlolaPoniBeach'
out(PN, P, 'coast', 38, 34, drawn('StrandPoni'), 'violet cliffs round a score board for the best wave', (-38, 60))
own(PN, P, 'SurfHut', 'mart', 9, 8, inside('Shop'), 'nobody at the counter, and the best times of the year on the wall')
P = 'Ancient Poni Path'
AP = 'AlolaAncientPoniPath'
out(AP, P, 'wild place', 62, 44, drawn('CanyonPoni'), 'broken pillars on both sides, a farm with MUDSDALE among them', (88, 58))
own(AP, P, 'HapusHouse', 'house', 15, 10, inside('RoomsSea'), 'a stable and a kitchen in one room')
out('AlolaPoniBreakerCoast', 'Poni Breaker Coast', 'coast', 50, 32, drawn('Breaker'), 'white water on violet rocks, two statues looking at each other', (150, 74))
P = 'Ruins of Hope'
RH = 'AlolaRuinsOfHope'
out(RH, P, 'cave', 22, 20, inside('Ruin'), 'water running down the walls, a violet line under it')
door('AlolaPoniBreakerCoast', 'ruins-door', RH)
door(RH, 'inner-door', room(RH + '_Inner', P, 'RUIN_INNER'), 'mat')
door(RH + '_Inner', 'altar-door', room(RH + '_Altar', P, 'RUIN_ALTAR'), 'mat')

P = 'Exeggutor Island'
EX = 'AlolaExeggutorIsland'
out(EX, P, 'coast', 46, 52, drawn('JunglePoni'), 'palms on a hill, and then one of them walks away', (0, 0))
out(EX + '_Top', P, 'coast', 26, 22, drawn('JunglePoni'), 'a round lawn high over the sea, necks swaying at its edge: here HAPU tries you', (4, -22))
own(EX, P, 'RainCave', 'cave', 14, 11, drawn('CaveRain'), 'a curtain of rain before a dry corner')

P = 'Vast Poni Canyon'
VP = 'AlolaVastPoniCanyon'
out(VP, P, 'wild place', 36, 34, drawn('Canyon'), 'walls of gold so high that the path is dark at noon', (96, 24))
out(VP + '_FirstCave', P, 'cave', 46, 28, drawn('CaveGold'), 'bridges of thin planks over blue light')
out(VP + '_Shelves', P, 'wild place', 70, 44, drawn('Canyon'), 'five shelves of gold rock, bridges between some and not between others')
out(VP + '_2F', P, 'cave', 46, 28, drawn('CaveGold'), 'slots so narrow that you go through sideways')
out(VP + '_2FDeep', P, 'cave', 32, 24, drawn('CaveGold'), 'holes in the floor, and blocks that fit them')
out(VP + '_3F', P, 'cave', 32, 24, drawn('CaveGold'), 'crystals that ring when you walk')
out(VP + '_UnderTheTree', P, 'wild place', 34, 30, drawn('Canyon'), 'a tree whose roots are the only bridge')
out(VP + '_Lake', P, 'cave', 46, 30, drawn('CaveGold'), 'a black lake with an island in two of its corners')
out(VP + '_TrialCorridor', P, 'wild place', 18, 34, drawn('Canyon'), 'prayer stones on both sides, something moving behind them', (4, 46))
out(VP + '_TrialBowl', P, 'wild place', 26, 20, drawn('Canyon'), 'a round floor of rock with one stand', (0, 26))
door(VP, 'cave-mouth', VP + '_FirstCave', 'south-mouth')
door(VP + '_FirstCave', 'north-mouth', VP + '_Shelves', 'first-shelf')
door(VP + '_Shelves', 'second-shelf', VP + '_2F', 'south-mouth')
door(VP + '_2F', 'north-mouth', VP + '_Shelves', 'third-shelf')
door(VP + '_Shelves', 'third-shelf-cave', VP + '_2FDeep', 'south-mouth')
door(VP + '_2FDeep', 'stairs', VP + '_3F', 'stairs')
door(VP + '_3F', 'south-mouth', VP + '_Shelves', 'fourth-shelf')
door(VP + '_Shelves', 'roots', VP + '_UnderTheTree', 'roots')
door(VP + '_UnderTheTree', 'lake-hole', VP + '_Lake', 'stairs')
door(VP + '_UnderTheTree', 'bridge', VP + '_TrialCorridor', 'bridge')
P = 'Altar'
AL = 'AlolaAltarOfTheSunne'
out(AL, P, 'wild place', 26, 30, drawn('Altar'), 'one long white stair up to a disc of the sun, blue water in the lines of the stone', (0, -4))

P = 'Poni Grove'
PG = 'AlolaPoniGrove'
out(PG, P, 'wild place', 50, 34, drawn('JunglePoni'), 'a wood of black trunks, golden light between them', (132, 24))
P = 'Poni Plains'
PP = 'AlolaPoniPlains'
out(PP, P, 'wild place', 76, 58, drawn('Poni'), 'golden grass over your head in the wind, one tree leaning on a cliff', (134, -34))
out('AlolaPlainsGrotto', 'Resolution Cave', 'cave', 16, 12, drawn('CaveRib'), 'a stone stand in the lamp-dark, waiting for a KOMMO-O')
door(PP, 'grotto-door', 'AlolaPlainsGrotto', 'mouth')
out('AlolaPoniMeadow', 'Poni Meadow', 'wild place', 50, 34, drawn('MeadowPoni'), 'violet flowers under a purple cliff, wind in all of them', (84, -34))
P = 'Resolution Cave'
RS = 'AlolaResolutionCave'
out(RS, P, 'cave', 46, 32, drawn('CaveDeep'), 'green-black rock with great bites out of it')
door('AlolaPoniMeadow', 'resolution-cave-door', RS, 'east-mouth')
out(RS + '_B1F', P, 'cave', 46, 24, drawn('CaveDeep'), 'a crossing with a pocket at each corner')
door(RS, 'stairs', RS + '_B1F', 'stairs')
out(RS + '_Den', P, 'cave', 24, 20, drawn('CaveDeep'), 'a round den, everything in it chewed')
door(RS + '_B1F', 'ramp', RS + '_Den', 'ramp')
out('AlolaPoniCoast', 'Poni Coast', 'coast', 50, 32, drawn('Poni'), 'a bare sandy shelf high above the sea, clouds of dust racing over it', (150, -66))
out('AlolaPoniGauntlet', 'Poni Gauntlet', 'wild place', 34, 76, drawn('Poni'), 'seven bridges, a waterfall beside each', (158, -142))
P = 'Battle Tree'
BT = 'AlolaBattleTree'
out(BT, P, 'town', 38, 34, drawn('Poni'), 'a dead tree as big as a castle, lamps in its windows', (156, -176))
own(BT, P, 'Hall', 'hall', 22, 16, inside('Battletree'), 'the inside of a trunk, counters round it')
own(BT + '_Hall', P, 'Deck', 'gym', 17, 13, inside('Battletree'), 'a floor among the leaves')

grid(SV, 'up', PW, 26, 4)
grid(PW, 'left', PN, 74, 5)
grid(PW, 'right', AP, 80, 4)
grid(AP, 'right', 'AlolaPoniBreakerCoast', 90, 4)
grid(AP, 'up', VP, 112, 3, STONE)
grid(AP, 'up', PG, 142, 3)
grid(PG, 'up', PP, 156, 3)
grid(PP, 'left', 'AlolaPoniMeadow', -16, 2)
grid(PP, 'up', 'AlolaPoniCoast', 174, 3)
grid('AlolaPoniCoast', 'up', 'AlolaPoniGauntlet', 174, 4)
grid('AlolaPoniGauntlet', 'up', BT, 174, 4, STONE)
grid(EX, 'up', EX + '_Top', 14, 2)
grid(VP + '_TrialCorridor', 'up', VP + '_TrialBowl', 11, 3, STONE)
grid(VP + '_TrialBowl', 'up', AL, 11, 3, STONE)

neck('lastgrunts', AP, VP, 'the paved way between two pillars past HAPU\'s house, grunts before it')
neck('canyon', VP + '_TrialBowl', AL, 'the trial gate at the foot of the long stair')
neck('ultra', SV, 'whiscash-boat-door', 'the bolted hatch of MINA\'s boat', width=1)
neck('mina', EX, EX + '_Top', 'the broken steps up to HAPU\'s trial ground: play the flute at the stand below them, and the necks of the EXEGGUTOR lift you')
neck('league', AP, PG, 'HAPU\'s fence at the corner')
neck('grove', PG, PP, 'a net of light, the squad beside it')
neck('giovanni', PP, 'AlolaPoniMeadow', 'grunts round the leaning tree')
neck('hunt4', 'AlolaPoniMeadow', 'resolution-cave-door', 'the police rope across the mouth', width=2)
neck('guzzlord', PP, 'AlolaPoniCoast', 'LOOKER with a rope across the road')
shut(VP + '_UnderTheTree', VP + '_Lake', 'acerola', 'LAPRAS, and SHARPEDO for its corners')
shut(VP + '_UnderTheTree', VP + '_TrialCorridor', 'squad3', 'the squad on the bridge')

# ---------------------------------------------------------------- ULTRA SPACE

US = 'AlolaUltraSpace'
P = 'Ultra Megalopolis'
UG = 'AlolaUltraMegalopolis'
out(UG, P, 'city', 24, 52, drawn('Megalo'), 'a black city lit in blue-white and violet, slim towers, and one huge tower full of light')
P = 'Megalo Tower'
MGT = 'AlolaMegaloTower'
out(MGT, P, 'hall', 24, 42, inside('MegaloHall'), 'ramps up a black tower, a white sky on the roof')
door(UG, 'tower-door', MGT)
WORLDS = (
    ('Ultra Deep Sea', 'AlolaUltraDeepSea', 46, 24, 'UltraDeep', 'a shining shape like a tree among pale growths like coral, NIHILEGO drifting behind it'),
    ('Ultra Jungle', 'AlolaUltraJungle', 46, 34, 'UltraJungle', 'huge trunks tied together by vines under a red sky, a volcano behind'),
    ('Ultra Desert', 'AlolaUltraDesert', 46, 34, 'UltraDesert', 'tall rock towers with doors and windows cut in them, pale sand under a hot white sky'),
    ('Ultra Plant', 'AlolaUltraPlant', 46, 34, 'UltraPlant', 'growths like cables and pylons on black ground, XURKITREE standing far off'),
    ('Ultra Forest', 'AlolaUltraForest', 32, 34, 'UltraForest', 'a golden autumn wood, its flowers folded like paper'),
    ('Ultra Crater', 'AlolaUltraCrater', 46, 24, 'UltraCrater', 'towers like bamboo on grey-green moon ground, under stars'),
    ('Ultra Ruin', 'AlolaUltraRuin', 46, 34, 'UltraRuin', 'the shopping street of HAU\'OLI in some other future: snapped towers, dead lamps, sand'))
for p, n, w, h, s, memo in WORLDS:
    out(n, p, 'wild place', w, h, drawn(s), memo)
P = 'The four Wilds'
WILDS = (('Water', 'UltraDeep', 'a pool under a waterfall'), ('Cliff', 'UltraCrater', 'a high rock shelf in the wind'),
         ('Forest', 'UltraForest', 'a flower field at the edge of a wood'), ('Cave', 'UltraDeep', 'a dim hall of rock'))
for n, s, memo in WILDS:
    out(US + '_%sWilds' % n, P, 'wild place', 24, 18, drawn(s), memo)
P = 'Altar'
out('AlolaMirroredAltar', P, 'wild place', 26, 30, drawn('AltarNight'), 'the same stair by night, a disc of the moon, somebody already sitting there')

# ---------------------------------------------------------------- TEAM ROCKET'S CASTLE

P = 'TEAM ROCKET\'S CASTLE'
CA = 'AlolaRocketsCastle'
out(CA + '_Court', P, 'town', 60, 44, drawn('CastleCourt'), 'red light on white paving, a brick castle where the mansion stood')
MH = CA + '_MainHall'
out(MH, P, 'hall', 26, 18, inside('Rocketcastle'), 'black floor, thin green lines, a red R as high as the wall')
door(CA + '_Court', 'castle-door', MH)
LW, RW, UH = CA + '_LeftWing', CA + '_RightWing', CA + '_UpperHall'
out(LW, P, 'hall', 47, 37, inside('Rocketcastle'), 'ten rooms and not one door between them, only panels of blue light')
door(MH, 'left-wing-door', LW, 'way-in')
PADS = (('1-north-west', '2-in'), ('2-out', '1-south-east'), ('1-south-west', '3-right-in'), ('3-right-north-west', '2-closet'), ('3-right-south-west', '3-middle-in'),
        ('3-middle-north', '4-in'), ('4-out', '3-middle-back'), ('3-middle-south', '3-left-in'), ('3-left-south-east', '5-in'), ('5-out', '6-in'), ('6-out', '7-in'),
        ('7-out', '8-in'), ('8-out', '9-in'), ('9-south', '8-closet'), ('9-north', '7-closet'), ('9-west', '10-in'))
for a, b in PADS:
    door(LW, 'pad-' + a, LW, 'pad-' + b)
own(LW, P, 'ArchiesRoom', 'gym', 15, 13, inside('Rocketrooms'), 'a blue edge, a painting of a storm, a switch behind it')
out(RW, P, 'hall', 47, 26, inside('Rocketcastle'), 'six floors of flowers that light up in an order')
door(MH, 'right-wing-door', RW, 'way-in')
for k in range(1, 6):
    door(RW, 'pad-%d-out' % k, RW, 'pad-%d-in' % (k + 1))
own(RW, P, 'MaxiesRoom', 'gym', 15, 13, inside('Rocketrooms'), 'a red edge, a painting of a volcano, a switch behind it')
out(UH, P, 'hall', 26, 16, inside('Rocketcastle'), 'two black doors left and right, one of gold between')
door(MH, 'stairs', UH, 'stairs')
UR, UL = CA + '_UpperRightWing', CA + '_UpperLeftWing'
out(UR, P, 'hall', 47, 26, inside('Rocketcastle'), 'red statues of PERSIAN whose eyes throw you out')
door(UH, 'right-wing-door', UR, 'way-in')
own(UR, P, 'LysandresRoom', 'gym', 15, 13, inside('Rocketrooms'), 'an orange edge, one blue button and one orange')
out(UL, P, 'hall', 47, 26, inside('Rocketcastle'), 'red arrows, and a floor that does what they say')
door(UH, 'left-wing-door', UL, 'way-in')
own(UL, P, 'CyrussRoom', 'gym', 15, 13, inside('Rocketrooms'), 'a grey edge, a yellow G, a panel in the wall')
BD = CA + '_LusaminesRoom'
out(BD, P, 'house', 15, 12, inside('Mansion'), 'the bed as she left it, and LILLIE on guard')
door(UH, 'lusamines-room-door', BD)
own(BD, P, 'MirrorRoom', 'gym', 17, 13, inside('Rocketrooms'), 'red curtains, black chairs, the back of a mirror')
door(BD + '_MirrorRoom', 'warp', CA + '_PreservationRoom', 'warp')
out(CA + '_PreservationRoom', P, 'hall', 24, 20, inside('Rocketcastle'), 'a dark hall, and a red wall that is all one R')

neck('rrgate', CA + '_Court', 'castle-door', 'a grunt right before the castle door', width=1)
neck('archie', MH, 'right-wing-door', 'posts standing out of the floor', width=2)
neck('maxie', MH, 'stairs', 'the card door at the head of the stairs', width=2)
neck('lysandre', UH, 'left-wing-door', 'arrows that run the wrong way', width=2)
neck('cyrus', BD, 'mirror-room-door', 'the mirror that is a door', width=1)
neck('ghetsis', BD + '_MirrorRoom', 'warp', 'GHETSIS before the warp', width=1)

# ---------------------------------------------------------------- the story's own roads: boats, waves, lifts, holes in the sky

FERRY = [(HM, 'ferry'), (HW, 'ferry'), (MP, 'ferry'), (AF, 'ferry'), (SV, 'ferry')]
OPENS = {(0, 1): 'hala', (0, 2): 'aether1', (0, 3): 'aether1', (1, 2): 'aether1', (1, 3): 'aether1', (2, 3): 'aether1'}
for i in range(5):
    for k in range(i + 1, 5):
        link('ferry', *FERRY[i], *FERRY[k], OPENS.get((i, k), 'lusamine'), 'the ticket desk names a hall only when the story has taken you there', by_list=k == 4)
link('boat', HR, 'fabas-boat', AF, 'fabas-boat', 'olivia', 'FABA\'s boat, from the end of the resort\'s deck')
link('boat', MP, 'gladions-boat', AQ, 'gladions-boat', 'nanu', 'GLADION\'s boat by night')
link('boat', AF, 'gladions-boat', SV, 'ferry', 'lusamine', 'GLADION\'s own boat, once, before any ferry sells the way')
link('boat', SV, 'rowing-boat', EX, 'rowing-boat', 'hope', 'the chief of the village stands on the pier beside it, and rows')
for a, b, step in ((BW, HH, 'hala'), (HH, UB, 'guzma1'), (UB, PN, 'lusamine'), (BW, PN, 'lusamine')):
    link('mantine', a, 'mantine', b, 'mantine', step, 'and only to a beach you have walked on; HEAHEA\'s counts from the start')
link('bus', R10, 'bus-stop', HT, 'bus-stop', None, 'the road on foot is there too')
link('hole', AL, 'hole', UG, 'landing', 'dusk', 'on SOLGALEO or LUNALA')
for w in WORLDS:
    link('hole', AL, 'hole', w[1], 'landing', 'ultra', 'by the flight, which is a game of its own and no map')
for w in WILDS:
    link('hole', AL, 'hole', US + '_%sWilds' % w[0], 'landing', 'league', 'by the flight')
link('hole', AL, 'hole', 'AlolaMirroredAltar', 'landing', 'league', 'by the flight')
link('change', CO, 'south-gate', CA + '_Court', 'south-gate', 'grove', 'from the call of LILLIE and WICKE until GIOVANNI is beaten the N door of the hall leads to the castle court instead')
link('ship', HM, 'ss-anne', None, None, None, 'the S.S. ANNE, from KANTO and back, at any time')

SHIPS = {'hala': [('AlolaHauoliMarina', 'the ferry\'s gangway; KUKUI\'s boat beside it')],
         'aether1': [(AF, 'the gangway of the front dock')], 'nanu': [(MP, 'the end of the pier')], 'lusamine': [(AF, 'the plank of GLADION\'s own boat, apart from the ferry\'s gangway')],
         'hope': [(SV, 'the steps down to the rowing boat')], 'dusk': [(AL, 'the last step before the hole')]}
for step, rows in SHIPS.items():
    for m, what in rows:
        neck(step, m, None, what, width=1 if step == 'dusk' else 2)
# where the way round is a name on a list: nobody stands there, the desk of the hall does not sell the crossing before its step
for m in (HM, HW):
    desk('aether1', m + '_FerryTerminal', 'MALIE and the PARADISE are on the list only when you have the pass of the Paradise')
for m in (HM, HW, MP):
    desk('lusamine', m + '_FerryTerminal', 'SEAFOLK is on the list only once GLADION has landed you there')
desk('lusamine', AF, 'the ferry of the front dock names SEAFOLK only after GLADION\'s own boat')

# ---------------------------------------------------------------- the sets

# what the drawn sets do not hold (read off their own lists), and what the maps on them can do without it
GAPS = {
    'AlolaIsle': 'stone lamps for the trail, yellow flowers in the tall grass, a plank bridge over the gap of Route 3 (the rope bridge will do)',
    'AlolaHomes': 'the golf villa of Route 2, a cart with one wheel for the Berry Fields, the striped trial barrier (AlolaYard has one; as a sprite it can go), rocks to smash (a sprite)',
    'AlolaShore': 'great standing waves for Big Wave Beach (v is one low breaker), an islet of one palm, a cave door in the water; it is full',
    'AlolaMarina': 'the S.S. ANNE, far larger than the ferry; the boats of KUKUI and GLADION (the fishing boat will do); a bench',
    'AlolaHauoli': 'red gates before the tall grass (AlolaYard has one), the pool beside ILIMA\'s villa (AlolaHeahea has one)',
    'AlolaYard': 'the clay-yellow court (the battle court serves)',
    'AlolaMemorial': 'old stone stairs up the hill',
    'AlolaMeadow': 'boardwalks on two heights (they are in AlolaMeadowUlaula)',
    'AlolaRanch': 'a gate of the yard one cannot climb',
    'AlolaHeahea': 'the hotel, the office block and the second kind of tower: they are in AlolaHeaheaEast',
    'AlolaHeaheaEast': 'the porter\'s gate (a pair of posts and a man serve), the ferry (it is in AlolaHeahea)',
    'AlolaResort': 'the porter\'s gate, FABA\'s boat (the canoe or the fishing boat of AlolaMarina), a chain of pools on two heights',
    'AlolaKonikoni': 'stairs up to the lighthouse',
    'AlolaCrag': 'long yellow grass for the hollow of Ten Carat Hill, the back of the observatory; it is full',
    'AlolaLava': 'the islet with a pool inside for Route 7',
    'AlolaJungle': 'EXEGGUTOR palms with a bent neck, the flute stand, broken stone steps, the net of light',
    'AlolaRust': 'wrecked cars beside the red truck, a ring of rubble',
    'AlolaMalie': 'fronts of their own for the gym and the community center (they share the hall), palms, a pier; it is full',
    'AlolaGarden': 'palms (the bamboo, the pines and the plum tree serve), the white rail of the road',
    'AlolaCape': 'a raft (a sprite), TAUROS rocks (sprites; road cones are in AlolaCoastRoad), a berry tree (Hoenn\'s); the swing is in AlolaHeadland',
    'AlolaWaste': 'the lift cage with its crane (a cave mouth serves), trolleys',
    'AlolaDesert': 'sand that drifts by itself (the drifts are drawn still); it is full',
    'AlolaPoni': 'the front of the guardian\'s hall (it is in AlolaBreaker), low walls, a gate and a wooden board (they are in AlolaCanyon), dust that moves by itself (the clouds are drawn still); it is full',
    'AlolaCanyon': 'prayer stones (the stone lanterns serve), the old gate; it is full',
    'AlolaShrine': 'violet rock for Poni (its C is grey)',
    'AlolaRain': 'a berry tree (Hoenn\'s), a find\'s lamp that still burns (its lamps are broken)',
    'AlolaStrand': 'an islet of one palm, a cave door in the water',
    'AlolaSeafolk': 'woods; it is full',
}

# ---------------------------------------------------------------- lists

BATCHES = [
    ('1a', ['Hau\'oli Outskirts', 'Route 1', 'Trainers\' School', 'Iki Town', 'Mahalo Trail and Plank Bridge']),
    ('1b', ['Hau\'oli City']),
    ('2', ['Route 2', 'Hau\'oli Cemetery', 'Berry Fields', 'Verdant Cavern', 'Route 3', 'Melemele Meadow', 'Seaward Cave', 'Kala\'e Bay']),
    ('3', ['Big Wave Beach', 'Sandy Cave', 'Ten Carat Hill', 'Melemele Sea', 'Ruins of Conflict']),
    ('4a', ['Heahea City', 'Heahea Beach']),
    ('4b', ['Route 4', 'Pikachu Valley', 'Paniola Town', 'Paniola Ranch']),
    ('5', ['Route 5', 'Brooklet Hill', 'Route 6', 'Royal Avenue', 'Hano Grand Resort', 'Hano Beach']),
    ('6', ['Route 7', 'Wela Volcano Park', 'Dividing Peak Tunnel', 'Route 8', 'Lush Jungle']),
    ('7', ['Diglett\'s Tunnel', 'Route 9', 'Konikoni City', 'Memorial Hill', 'Akala Outskirts', 'Ruins of Life']),
    ('8', ['Aether Paradise']),
    ('9a', ['Malie City', 'Malie Garden', 'Outer Cape']),
    ('9b', ['Route 10', 'Mount Hokulani', 'Hokulani Observatory', 'Route 11', 'Route 12', 'Blush Mountain']),
    ('10', ['Secluded Shore', 'Ula\'ula Beach', 'Route 13', 'Haina Desert', 'Ruins of Abundance']),
    ('11', ['Tapu Village', 'Route 14', 'Thrifty Megamart ruin', 'Route 15', 'Aether House', 'Route 16', 'Ula\'ula Meadow', 'The lake of the Sunne or Moone']),
    ('12', ['Route 17', 'Po Town', 'Shady House']),
    ('13', ['Seafolk Village', 'Poni Wilds', 'Poni Beach', 'Ancient Poni Path', 'Poni Breaker Coast', 'Ruins of Hope', 'Exeggutor Island']),
    ('14', ['Vast Poni Canyon', 'Altar', 'Ultra Megalopolis', 'Megalo Tower']),
    ('15', ['Mount Lanakila', 'Pokemon League']),
    ('16', ['Poni Grove', 'Poni Plains', 'Poni Meadow', 'Resolution Cave', 'Poni Coast', 'Poni Gauntlet', 'Battle Tree']),
    ('17', ['Ultra Deep Sea', 'Ultra Jungle', 'Ultra Desert', 'Ultra Plant', 'Ultra Forest', 'Ultra Crater', 'Ultra Ruin', 'The four Wilds']),
    ('18', ['TEAM ROCKET\'S CASTLE']),
]
# the table "Places by kind" of the notes: its number for each row, and the place (or the map) that answers each name
LIST = {
    'Towns and villages': ['Hau\'oli City', 'Iki Town', 'Heahea City', 'Paniola Town', 'Royal Avenue', 'Konikoni City', 'Malie City', 'Tapu Village', 'Po Town', 'Seafolk Village', 'Ultra Megalopolis'],
    'Routes': ['Route %d' % k for k in range(1, 18)],
    'Other open ground': ['Berry Fields', 'Melemele Meadow', 'Hau\'oli Cemetery', 'Mahalo Trail and Plank Bridge', 'Paniola Ranch', 'Pikachu Valley', 'Memorial Hill', 'Akala Outskirts', 'Malie Garden',
                          'Outer Cape', 'Blush Mountain', 'Ula\'ula Meadow', 'Poni Wilds', 'Ancient Poni Path', 'Poni Grove', 'Poni Plains', 'Poni Meadow', 'Poni Gauntlet'],
    'Coasts, seas and islands': ['Big Wave Beach', 'Kala\'e Bay', 'Melemele Sea', 'Heahea Beach', 'Hano Beach', 'Secluded Shore', 'Ula\'ula Beach', 'Poni Beach', 'Poni Breaker Coast', 'Poni Coast',
                                 'Exeggutor Island', 'The lake of the Sunne or Moone'],
    'Caves, mountains, wild interiors': ['Verdant Cavern', 'Seaward Cave', 'Ten Carat Hill', 'Sandy Cave', 'Brooklet Hill', 'Wela Volcano Park', 'Lush Jungle', 'Diglett\'s Tunnel', 'Dividing Peak Tunnel',
                                         'Mount Hokulani', 'Haina Desert', 'Vast Poni Canyon', 'Resolution Cave'],
    'Ruins and altars': ['Ruins of Conflict', 'Ruins of Life', 'Ruins of Abundance', 'Ruins of Hope', 'Altar'],
    'Buildings of note': ['Trainers\' School', 'Hano Grand Resort', RA + '_BattleRoyalDome', 'Aether Paradise', 'Hokulani Observatory', 'Thrifty Megamart ruin', 'Aether House', 'Shady House', 'Pokemon League', 'Battle Tree'],
    'Inside other places': [LAB, MALL, HS + '_PoliceStation', HS + '_IlimasHouse', HM, R2 + '_MotelRoom1',
                            HG + '_TideSongHotel', HE + '_DimensionalResearchLab', HE + '_OfficeBlock_2F', PR + '_Nursery', RA + '_ThriftyMegamart', R8 + '_FossilRestorationCenter', R8W + '_MotelRoom1',
                            R8 + '_AetherTrailer', KL + '_Lighthouse', R9 + '_PoliceStation',
                            ML, MK, MC + '_KantonianGym', OC + '_RecyclingPlant', BM + '_PowerStation', R13 + '_MotelRoom1', AP + '_HapusHouse'],
    'Ultra Space': [w[0] for w in WORLDS] + ['The four Wilds', 'Megalo Tower'],
}
MORE = ['AlolaPlainsGrotto', 'Mount Lanakila', 'TEAM ROCKET\'S CASTLE', R16 + '_AetherTrailer']      # named beside the numbers
LEFT_OUT = {'Festival Plaza': 'a side park, the owner\'s to decide', 'Poké Pelago': 'a side park, the owner\'s to decide',
            'The flight': 'a game of its own, no map'}
# headings of the notes under another name, and small places that are a part of another map
ALIAS = {'Hau\'oli Outskirts and Kukui\'s lab': 'Hau\'oli Outskirts', 'Mahalo Trail, Plank Bridge, Ruins of Conflict': 'Ruins of Conflict', 'Paniola Ranch and the Nursery': 'Paniola Ranch',
         'Aether Paradise, all floors': 'Aether Paradise', 'Secluded Shore and Ula\'ula Beach': 'Secluded Shore', 'Thrifty Megamart, abandoned': 'Thrifty Megamart ruin',
         'Lake of the Moone / Lake of the Sunne': 'The lake of the Sunne or Moone', 'Pokemon League of Alola': 'Pokemon League', 'Altar of the Sunne / Altar of the Moone': 'Altar',
         'Ultra Space Wilds': 'The four Wilds'}
WITHIN = {'Lighthouse Point': KL, 'Hokulani\'s yard': HO + '_Yard', 'The mirrored world': 'AlolaMirroredAltar'}

# which place of ../chokes.json a map belongs to: the longest beginning that fits
PLACE_OF = {
    'HauoliMarina': "Hau'oli Marina", 'HauoliCity': "Hau'oli City", 'BigWaveBeach': 'Big Wave Beach', 'SandyCave': 'Sandy Cave', 'TrainersSchool': "Trainers' School",
    'HauoliOutskirts': "Hau'oli Outskirts", 'HauoliOutskirts_KukuisLab': "KUKUI's lab", 'IkiTown': 'Iki Town', 'MahaloTrail': 'Mahalo Trail', 'PlankBridge': 'Plank Bridge',
    'RuinsOfConflict': 'Ruins of Conflict', 'TenCaratHill': 'Ten Carat Hill', 'TenCaratHill_UnderseaCave': 'Ten Carat undersea cave', 'HauoliCemetery': "Hau'oli Cemetery",
    'BerryFields': 'Berry Fields', 'VerdantCavern': 'Verdant Cavern', 'MelemeleMeadow': 'Melemele Meadow', 'SeawardCave': 'Seaward Cave', 'KalaeBay': "Kala'e Bay", 'MelemeleSea': 'Melemele Sea',
    'HeaheaCity': 'Heahea City', 'HeaheaBeach': 'Heahea Beach', 'PikachuValley': 'Pikachu Valley', 'PaniolaTown': 'Paniola Town', 'PaniolaTown_EastYard': 'Paniola Town east yard',
    'PaniolaRanch': 'Paniola Ranch', 'Route5': 'Route 5 (south)', 'Route5_North': 'Route 5 (north)', 'BrookletHill': 'Brooklet Hill', 'RoyalAvenue': 'Royal Avenue',
    'WelaVolcanoPark': 'Wela Volcano Park', 'DividingPeakTunnel': 'Dividing Peak Tunnel', 'LushJungle': 'Lush Jungle', 'DiglettsTunnel': "Diglett's Tunnel", 'KonikoniCity': 'Konikoni City',
    'KonikoniCity_LighthousePoint': 'Konikoni lighthouse', 'MemorialHill': 'Memorial Hill', 'AkalaOutskirts': 'Akala Outskirts', 'RuinsOfLife': 'Ruins of Life',
    'HanoGrandResort': 'Hano Grand Resort', 'HanoBeach': 'Hano Beach', 'AetherParadise_FrontDock': 'Aether Paradise', 'AetherParadise_1F': 'Aether Paradise',
    'AetherParadise_WorksQuay': 'Aether works quay', 'AetherParadise_ConservationArea': 'Aether Conservation Area', 'AetherParadise_B2F': 'Aether B2F and labs',
    'AetherParadise_Court': 'Aether court', 'RocketsCastle_Court': 'Aether court', 'AetherParadise_RearLawns': 'Aether rear lawns', 'AetherParadise_Mansion': "LUSAMINE's mansion",
    'AetherParadise_Mansion_LusaminesRoom': 'Preservation Room', 'AetherParadise_Mansion_PreservationRoom': 'Preservation Room', 'MalieCity': 'Malie City', 'MalieGarden': 'Malie Garden',
    'OuterCape': 'Outer Cape', 'MountHokulani': 'Mount Hokulani', 'HokulaniObservatory': 'Hokulani Observatory', 'BlushMountain': 'Blush Mountain', 'SecludedShore': 'Secluded Shore',
    'UlaulaBeach': "Ula'ula Beach", 'HainaDesert': 'Haina Desert', 'RuinsOfAbundance': 'Ruins of Abundance', 'TapuVillage': 'Tapu Village', 'ThriftyMegamart': 'Thrifty Megamart ruin',
    'AetherHouse': 'Aether House', 'AetherHouse_Hall_BackRoom': "Children's room", 'UlaulaMeadow': "Ula'ula Meadow", 'LakeOfTheMoone': 'Lake of the Sunne or Moone', 'PoTown': 'Po Town',
    'ShadyHouse': 'Shady House', 'MountLanakila': 'Mount Lanakila', 'MountLanakila_OuterLedge': 'Mount Lanakila summit', 'MountLanakila_HighMountainside': 'Mount Lanakila summit',
    'MountLanakila_Plaza': 'Mount Lanakila summit', 'PokemonLeague': 'Pokemon League', 'SeafolkVillage': 'Seafolk Village', 'SeafolkVillage_WhiscashBoat': "MINA's boat", 'PoniWilds': 'Poni Wilds',
    'PoniBeach': 'Poni Beach', 'AncientPoniPath': 'Ancient Poni Path', 'PoniBreakerCoast': 'Poni Breaker Coast', 'RuinsOfHope': 'Ruins of Hope', 'ExeggutorIsland': 'Exeggutor Island',
    'ExeggutorIsland_Top': 'Exeggutor Island top', 'VastPoniCanyon': 'Vast Poni Canyon', 'AltarOfTheSunne': 'Altar', 'PoniGrove': 'Poni Grove', 'PoniPlains': 'Poni Plains',
    'PlainsGrotto': 'Plains Grotto', 'PoniMeadow': 'Poni Meadow', 'ResolutionCave': 'Resolution Cave', 'PoniCoast': 'Poni Coast', 'PoniGauntlet': 'Poni Gauntlet', 'BattleTree': 'Battle Tree',
    'UltraMegalopolis': 'Ultra Megalopolis', 'MegaloTower': 'Megalo Tower', 'MirroredAltar': 'Mirrored world', 'RocketsCastle_MainHall': 'ROCKET castle',
    'RocketsCastle_LeftWing': 'Castle left wing', 'RocketsCastle_RightWing': 'Castle right wing', 'RocketsCastle_UpperHall': 'Castle upper hall', 'RocketsCastle_UpperRightWing': 'Castle upper right wing',
    'RocketsCastle_UpperLeftWing': 'Castle upper left wing', 'RocketsCastle_LusaminesRoom': 'Castle upper hall', 'RocketsCastle_LusaminesRoom_MirrorRoom': "Castle LUSAMINE's room", 'RocketsCastle_PreservationRoom': 'Castle Preservation Room',
}
PLACE_OF.update({'Route%d' % k: 'Route %d' % k for k in range(1, 18) if k != 5})
PLACE_OF.update({w[1][5:]: w[0] for w in WORLDS})
PLACE_OF.update({'UltraSpace_%sWilds' % w[0]: 'Ultra Space Wilds (%s)' % w[0] for w in WILDS})
# roads of ../chokes.json that the ground makes by way of a third place, and borders that stand for one of its roads
OVER = {("Hau'oli City", 'Route 1'): "past the yard of the Trainers' School"}
SAME = {("Hau'oli Marina", 'Big Wave Beach'): ("Hau'oli City", 'Big Wave Beach'), ("Hau'oli Outskirts", 'Melemele Sea'): ("KUKUI's lab", 'Melemele Sea')}
# maps that open later than the rest of their place, which ../chokes.json cannot say
LATE = {TC + '_WestLedge': 'lusamine', VP + '_TrialCorridor': 'squad3', VP + '_TrialBowl': 'squad3', CA + '_Court': 'grove'}
GOALS = {'starter': [IK], 'school': [S2 + '_StaffOffice'], 'festival': [IK], 'ilimatest': [HM, HS], 'ilima': [VC + '_TotemsDen'], 'nebby': ['AlolaSeawardCave'], 'hala': [IK], 'gladion1': [R5],
         'lana': [BR + '_TotemsDen'], 'royal': [DM + '_Ring'], 'kiawe': [WV + '_TotemsDen'], 'mallow': [LJ + '_East'], 'plumeria1': [AO], 'olivia': [RL], 'aether1': [AC], 'garden': [MG],
         'sophocles': [HO + '_Corridor_Dome'], 'guzma1': [MG], 'mudsdale': [R12], 'acerola': [TM + '_BackRoom'], 'plumeria2': [YA], 'podoor': [R17], 'guzma2': [SU + '_Balcony_GuzmasRoom'],
         'gladion3': [YH + '_BackRoom'], 'nanu': [MC], 'faba1': [AQ], 'faba2': [AB + '_LabA', AB + '_LabB', AH], 'guzma3': [CO], 'squad2': [LM], 'lusamine': [LM + '_PreservationRoom'],
         'hope': [RH + '_Altar'], 'flute': [EX], 'lastgrunts': [AP], 'squad3': [VP + '_UnderTheTree'], 'canyon': [VP + '_TrialBowl'], 'dusk': [AL], 'ultra': [MGT], 'mina': [SV + '_WhiscashBoat'],
         'hapu': [EX + '_Top'], 'gladion5': [LA], 'crater': [LA + '_Crater'], 'league': [PL + '_Hub_ThroneRoom'], 'feast': [IK], 'grove': [PG], 'rrgate': [CA + '_Court'],
         'archie': [LW + '_ArchiesRoom'], 'maxie': [RW + '_MaxiesRoom'], 'lysandre': [UR + '_LysandresRoom'], 'cyrus': [UL + '_CyrussRoom'], 'ghetsis': [BD + '_MirrorRoom'],
         'giovanni': [CA + '_PreservationRoom'], 'hunt1': [DT + '_LowerLoop'], 'hunt2': [MM, VC], 'hunt3': [LJ + '_East'], 'hunt4': [R17, MG], 'guzzlord': [RS + '_Den'], 'redblue': [BT]}


# ---------------------------------------------------------------- build and check

def build():
    errors = []
    for name, m in MAPS.items():
        m['id'] = 'MAP_' + words(name)
        m['layout'] = 'LAYOUT_ALOLA_ROOM_' + m['shared'] if m['shared'] else 'LAYOUT_' + words(name)
        m['joins'], m['doors'] = [], []
    for a, side, b, lo, to, width, road in JOINS:
        A, B = MAPS[a], MAPS[b]
        A['joins'].append(dict(side=side, map=B['id'], offset=lo - to, **{'from': lo, 'to': lo + width - 1}, road=road))
        B['joins'].append(dict(side=BACK[side], map=A['id'], offset=to - lo, **{'from': to, 'to': to + width - 1}, road=road))
        k = 0 if side in ('up', 'down') else 1
        if AT[b][k] - AT[a][k] != lo - to:
            errors.append('%s and %s: the offset is not that of the island grid' % (a, b))
        for m, first in ((A, lo), (B, to)):
            edge = m['size'][0 if side in ('up', 'down') else 1]
            if first < 1 or first + width > edge - 1:
                errors.append('%s: the opening %d-%d to %s is not inside its edge of %d' % (m['name'], first, first + width - 1, (B if m is A else A)['name'], edge))
    seen = set()
    for a, da, b, db in DOORS:
        for x, dx, y, dy in ((a, da, b, db), (b, db, a, da)):
            if x not in MAPS:
                errors.append('door %s of %s, which is no map' % (dx, x))
            elif (x, dx) in seen:
                errors.append('two doors "%s" in %s' % (dx, x))
            elif y in MAPS:
                seen.add((x, dx))
                MAPS[x]['doors'].append(dict(door=dx, map=MAPS[y]['id'], to=dy))
    return errors


def groups():
    """the maps that lie side by side, each group on a grid of its own, found by walking the joins"""
    by, at, bad = {m['id']: m for m in MAPS.values()}, {}, []
    for m in MAPS.values():
        if m['id'] in at or not m['joins']:
            continue
        at[m['id']], q, group = (0, 0), [m['id']], []
        while q:
            i = q.pop(); p = by[i]; (x, y), (w, h) = at[i], p['size']
            group.append(i)
            for j in p['joins']:
                o = by[j['map']]
                spot = {'up': (x + j['offset'], y - o['size'][1]), 'down': (x + j['offset'], y + h),
                        'left': (x - o['size'][0], y + j['offset']), 'right': (x + w, y + j['offset'])}[j['side']]
                if o['id'] not in at:
                    at[o['id']] = spot; q.append(o['id'])
                elif at[o['id']] != spot:
                    bad.append('the joins do not close between %s and %s' % (p['name'], o['name']))
        for k, a in enumerate(group):
            for b in group[k + 1:]:
                (ax, ay), (bx, by_), (aw, ah), (bw, bh) = at[a], at[b], by[a]['size'], by[b]['size']
                if ax < bx + bw and bx < ax + aw and ay < by_ + bh and by_ < ay + ah:
                    bad.append('%s and %s lie over each other' % (by[a]['name'], by[b]['name']))
    return bad


def notes():
    """what the notes ask for: their headings from MELEMELE to the castle, and how many places each row of "Places by kind" counts"""
    heads, counts, on = [], {}, False
    with open(NOTES, encoding='utf8') as f:
        for line in f:
            row = re.match(r'\| ([^|]+?) \((\d+)\) \|', line)
            if row:
                counts[row.group(1)] = int(row.group(2))
            if line.startswith('# '):
                on = ' ISLAND (' in line or line.startswith(('# AETHER PARADISE', '# ULTRA SPACE', '# TEAM ROCKET'))
            elif on and line.startswith('## '):
                heads.append(re.sub(r' \([^)]*\)', '', line[3:].strip()))
    return heads, counts


def tally():
    """how much the notes find in each place: {place: {part: {items, trainers}}}, the larger of the two pairs of games. Read off the
    lists "Item checklist" and "Trainers"; items count what is given and hidden too, so it is the most a map may be asked to hold"""
    sums, on, place, part = {}, False, None, None
    with open(NOTES, encoding='utf8') as f:
        for line in f:
            if line.startswith('# '):
                on, place = ' ISLAND (' in line or line.startswith(('# AETHER PARADISE', '# ULTRA SPACE', '# TEAM ROCKET')), None
            elif on and line.startswith('## '):
                h = re.sub(r' \([^)]*\)', '', line[3:].strip())
                place, part = ALIAS.get(h, h), None
            elif on and line.startswith('### '):
                h = line[4:].strip()
                place, part = (h if h in {m['place'] for m in MAPS.values()} else place), None
            head = re.match(r'(?:- )?\*\*(Trainers|Item checklist)(?: \(([^)]*)\))?:?\*\*', line)
            if head:
                part = (head.group(2) or 'everywhere', 'trainers' if head.group(1) == 'Trainers' else 'items')
            elif line.startswith('**') or not line.strip():
                part = None
            elif place and part and re.match(r'- (S/M|US/UM|both pairs): ', line):
                body = line.split(': ', 1)[1]
                n = len(re.findall(r'\*\*[^*]+\*\*', body)) if part[1] == 'trainers' else sum(int(x) if x else 1 for x in re.findall(r'[^,]+?(?: x(\d+))?(?:,|$)', body.strip()))
                to = 'Mahalo Trail and Plank Bridge' if place == 'Ruins of Conflict' and re.search('Trail|Bridge', part[0]) else place
                row = sums.setdefault(to, {}).setdefault(part[0], {'items': 0, 'trainers': 0})
                row[part[1]] = max(row[part[1]], n)
    return sums


def open_maps(place=None):
    """the maps in the open and the caves, without the rooms that several places share"""
    return [m for m in MAPS.values() if m['kind'] in ('town', 'city', 'route', 'wild place', 'coast', 'cave') and not m['shared'] and place in (None, m['place'])]


def tight():
    """places with less than 60 tiles, open or indoors, for each thing and person the notes count there"""
    rows = []
    for place, parts in tally().items():
        area, n = sum(m['size'][0] * m['size'][1] for m in MAPS.values() if m['place'] == place and not m['shared']), sum(sum(p.values()) for p in parts.values())
        if area and n and area / n < 60:
            rows.append('%s: %d tiles for %d things and trainers' % (place, area, n))
    return rows


def marks():
    """[ours] or named: every map stands on words of the notes, or on a reason in atlas_holds.OURS. And what each map must hold"""
    letters = lambda s: re.sub('[^a-z0-9]', '', s.lower())
    with open(NOTES, encoding='utf8') as f:
        text = letters(f.read())
    errors, short = [], {n[5:] for n in MAPS}
    for name in ('NAMED', 'OURS', 'COLOUR', 'SPOTS', 'HOLDS'):
        errors += ['atlas_holds.%s has %s, which is no map' % (name, n) for n in getattr(holds, name) if n not in short]
    errors += ['FLY lands on %s, which is no map' % n for n in holds.FLY if n not in short]
    errors += ['a reason for the side of %s and %s, which do not touch' % k for k in holds.SIDES if not any((a[5:], b[5:]) == k for a, _, b, *_ in JOINS)]
    for name, m in MAPS.items():
        n = name[5:]
        m['ours'], m['holds'], m['colour'], m['fly'] = holds.OURS.get(n), holds.HOLDS.get(n, []), holds.COLOUR.get(n), n in holds.FLY
        words_ = holds.NAMED.get(n, n.split('_')[-1])
        if not m['ours'] and letters(words_) not in text:
            errors.append('%s: the notes have no "%s"; give it words of theirs in NAMED, or a reason in OURS' % (n, words_))
        if m in open_maps() and not m['holds']:
            errors.append('%s lies in the open, and HOLDS does not say what it must hold' % n)
        if m['sheet'][1].startswith('AlolaCave') != bool(m['colour']):
            errors.append('%s: %s' % (n, 'a colour, and not on the sheet of the caves' if m['colour'] else 'no colour for this cave'))
        spots = [k['spot'] for k in NECKS if k['map'] == name] + [x[s] for x in LINKS for e, s in (('a', 'spotA'), ('b', 'spotB')) if x[e] == name]
        spots += holds.SPOTS.get(n, []) + (['fly-landing'] if m['fly'] else [])
        m['spots'] = sorted(set(spots))
    for a, side, b, lo, to, width, road in JOINS:
        for n in (a, b):
            s = MAPS[n]['sheet']
            if road in LETTER:
                letter = sheet(s[1])['letters'].get(LETTER[road])
                if not letter:
                    errors.append('%s to %s is %s, and %s has no letter %s' % (a, b, road, s[1], LETTER[road]))
                    continue
                for j in MAPS[n]['joins']:              # each side says it in its own set's words, which `region` holds beside the plan
                    if j['road'] == road and j['map'] == MAPS[b if n == a else a]['id']:
                        j['road'] = letter['name']
    return errors


def sheet(name):
    """the sheet of a set; a set in another island's greens has the letters and stamps of the one it is "like" """
    with open(os.path.join(KIT, words(name).lower() + '.json'), encoding='utf8') as f:
        s = json.load(f)
    return sheet(s['like'][len('gTileset_'):]) if 'like' in s else s


def ours():
    """the sets drawn for Alola"""
    names = set()
    for f in os.listdir(KIT):
        if f.startswith('alola_'):
            with open(os.path.join(KIT, f), encoding='utf8') as g:
                names.add(json.load(g)['set'][len('gTileset_'):])
    return names


def check():
    errors = groups() + marks()
    by = {m['id']: m for m in MAPS.values()}
    if len(by) != len(MAPS):
        errors.append('two maps with one id')
    sizes, used = {}, {m['sheet'][1] for m in MAPS.values()}
    for m in MAPS.values():
        now = (tuple(m['size']), m['kind'], sorted(d['door'] for d in m['doors']))
        first = sizes.setdefault(m['layout'], (m['name'], now))
        if first[1] != now:
            errors.append('%s and %s share a layout, and differ in size, kind or doors: %s, %s' % (first[0], m['name'], first[1], now))
        s = m['sheet']
        if not os.path.exists(os.path.join(KIT, words(s[1]).lower() + '.json')):
            errors.append('%s: the sheet %s is not drawn' % (m['name'], s[1]))
        if len({(j['side'], j['map']) for j in m['joins']}) != len(m['joins']):       # an exit is found by its side and its neighbour
            errors.append('%s joins one neighbour twice on one side' % m['name'])
        for j in m['joins']:
            back = [k for k in by[j['map']]['joins'] if k['map'] == m['id'] and k['side'] == BACK[j['side']]]
            if len(back) != 1 or back[0]['offset'] != -j['offset'] or back[0]['to'] - back[0]['from'] != j['to'] - j['from'] or back[0]['from'] != j['from'] - j['offset']:
                errors.append('%s %s %s: no matching way back' % (m['name'], j['side'], by[j['map']]['name']))
        for d in m['doors']:
            if not any(o['door'] == d['to'] and o['map'] == m['id'] and o['to'] == d['door'] for o in by[d['map']]['doors']):
                errors.append('%s: no way back from the door %s' % (m['name'], d['door']))
    errors += ['%s is on no map' % s for s in GAPS if all(m['sheet'][1] != s for m in MAPS.values())]
    errors += ['the set %s is drawn and on no map' % s for s in sorted(ours() - used)]
    have, listed = {m['place'] for m in MAPS.values()}, [p for _, ps in BATCHES for p in ps]
    heads, counts = notes()
    for kind, places in LIST.items():
        if counts.get(kind) != len(places) or len(set(places)) != len(places):
            errors.append('"%s": the notes count %s places, the atlas lists %d' % (kind, counts.get(kind), len(places)))
        errors += ['the notes have the place "%s", the atlas has no map of it' % p for p in places if p not in have and p not in MAPS]
    errors += ['no map of ' + p for p in MORE if p not in have and p not in MAPS]
    errors += ['the notes have a heading "%s", the atlas no place' % h for h in heads if ALIAS.get(h, h) not in have and h not in LEFT_OUT]
    errors += ['"%s" is in no batch' % p for p in sorted(have) if p not in listed]
    errors += ['the batches have "%s", and no map has' % p for p in listed if p not in have]
    errors += ['"%s" is in two batches' % p for p in set(listed) if listed.count(p) > 1]
    return errors + necks() + prove()[0]


def necks():
    """every choke of the story has its spot in a named map, one to three tiles wide, and a join it stands in is no wider"""
    errors, spots = [], set()
    for n in NECKS:
        m, to = MAPS[n['map']], n['to']
        if n.get('kind') == 'list':
            n['at'] = 'the list of the ticket desk'
        elif to in MAPS:
            j = [j for j in m['joins'] if j['map'] == MAPS[to]['id']]
            n['at'] = 'the way %s to %s' % (j[0]['side'], to) if len(j) == 1 else errors.append('%s: no single join between %s and %s' % (n['spot'], m['name'], to))
            n['width'] = j[0]['to'] - j[0]['from'] + 1 if j else 0
        elif to:
            n['at'] = 'the door ' + to
            if not any(d['door'] == to for d in m['doors']):
                errors.append('%s: %s has no door %s' % (n['spot'], m['name'], to))
        else:
            n['at'] = 'a link: ' + ', '.join(sorted({x['kind'] for x in LINKS if n['map'] in (x['a'], x['b']) and x['opens'] == n['id']}))
            if n['at'] == 'a link: ':
                errors.append('%s: no link of %s opens with it' % (n['spot'], m['name']))
        if not 1 <= n['width'] <= 3 and n.get('kind') != 'list':
            errors.append('%s is %d tiles wide' % (n['spot'], n['width']))
        if (n['id'], n['map'], n['spot']) in spots:
            errors.append('two spots %s in %s' % (n['spot'], n['map']))
        spots.add((n['id'], n['map'], n['spot']))
    with_choke, have = {s['id'] for s in PATH['steps'] if s.get('choke')}, {n['id'] for n in NECKS if n.get('kind') != 'list'}
    return errors + ['the choke %s has no neck' % i for i in sorted(with_choke - have)] + ['%s is no choke of the story' % i for i in sorted(have - with_choke)]


def edges():
    """[(a, b, step that opens it or None, what)] over every join, door and link"""
    opens = {}
    for n in NECKS:
        if n['to']:
            opens[(n['map'], n['to'])] = n['id']
    for a, b, step, by in SHUT:
        opens[(a, b)] = step
    rows = [(a, b, opens.get((a, b)) or opens.get((b, a)), 'join') for a, _, b, *_ in JOINS]
    rows += [(a, b, opens.get((a, da)) or opens.get((b, db)) or opens.get((a, b)) or opens.get((b, a)), 'door ' + da) for a, da, b, db in DOORS if a != b]
    return rows + [(x['a'], x['b'], x['opens'], x['kind']) for x in LINKS if x['b']]


def reach(ways, start, done):
    near = {}
    for a, b, step in ways:
        if step is None or step in done:
            near.setdefault(a, []).append(b); near.setdefault(b, []).append(a)
    seen, q = {start}, [start]
    while q:
        for o in near.get(q.pop(), ()):
            if o not in seen:
                seen.add(o); q.append(o)
    return seen


def prove():
    """Step by step: with everything shut as the story says, the maps one can reach are exactly those of the places the machine's list
    (../chokes.json, proved by ../../chokes.mjs) opens; the place of the step is among them; what its choke shuts is not."""
    errors, ids = [], [s['id'] for s in PATH['steps']]
    place = {}
    for name in MAPS:
        fits = [k for k in PLACE_OF if name[5:] == k or name[5:].startswith(k + '_')]
        if not fits:
            errors.append('%s belongs to no place of ../chokes.json' % name); continue
        place[name] = PLACE_OF[max(fits, key=len)]
    all_ways = edges()
    for a, b, step, _ in SHUT:
        if not any({a, b} == {x, y} for x, y, *_ in all_ways):
            errors.append('nothing to shut between %s and %s' % (a, b))
    roads = {frozenset(r[:2]): (r[2] if len(r) > 2 else None) for r in PATH['roads']}
    made = set()
    for a, b, step, what in all_ways:
        if a not in place or b not in place:
            continue
        p, q = place[a], place[b]
        if p == q:
            continue
        key = frozenset(SAME.get((p, q)) or SAME.get((q, p)) or (p, q))
        if key not in roads:
            errors.append('%s and %s meet (%s), ../chokes.json has no such road' % (a, b, what))
        elif roads[key] != step:
            errors.append('%s and %s meet (%s) and open with %s; ../chokes.json says %s' % (a, b, what, step, roads[key]))
        made.add(key)
    over = {frozenset(k) for k in OVER}
    errors += ['no way for the road ' + ' - '.join(sorted(k)) for k in roads if k not in made and k not in over]
    ways, table, before, first, late_now = [w[:3] for w in all_ways], [], set(), {}, {}
    for n in range(len(ids) + 1):
        done = set(ids[:n])
        maps, places = reach(ways, START, done), reach([(r[0], r[1], r[2] if len(r) > 2 else None) for r in PATH['roads']], PATH['start'], done)
        for m in maps - before:                                # a map that opens later than the rest of its place must be one of LATE
            if first.setdefault(place.get(m), n) != n:
                late_now[m] = ids[n - 1]
        errors += ['before step %d: nothing of %s can be reached' % (n + 1, p) for p in sorted(places - {place.get(m) for m in maps})]
        errors += ['before step %d: %s can be reached, its place is still shut' % (n + 1, m) for m in sorted(maps) if place.get(m) not in places]
        if n < len(ids):
            for g in GOALS[ids[n]]:
                if g not in maps:
                    errors.append('step %d %s: %s cannot be reached in its turn' % (n + 1, ids[n], g))
        table.append(sorted(maps - before))
        before = maps
        if n == len(ids):
            errors += ['never reached: ' + m for m in sorted(set(MAPS) - maps)]
    if late_now != LATE:
        errors.append('late inside their own place: %s, expected %s' % (late_now, LATE))
    for n, s in enumerate(PATH['steps']):
        if s.get('choke'):
            road = s['choke']['road']
            shut_places = {place[m] for k in range(n + 1) for m in table[k]}
            if road[1] in shut_places and road[0] in shut_places:
                errors.append('step %d %s: %s can be reached before it is done' % (n + 1, s['id'], road[1]))
    return errors, table


# ---------------------------------------------------------------- write

# a barrier that stands a few steps inside a map: the foot of the map may be walked on before, what lies past this mark may not
PAST = {'AlolaRoute3_Slope': 'past-barrier'}


def chokes_file(table):
    ids = [s['id'] for s in PATH['steps']]
    short = lambda m: m[5:]
    steps = []
    for n, s in enumerate(PATH['steps']):
        row = {'id': s['id'], 'goal': [short(g) for g in GOALS[s['id']]], 'beyond': [short(m) + (' ' + PAST[m] if m in PAST else '') for m in table[n + 1]],
               'necks': [{'map': short(k['map']), 'spot': k['spot'], 'width': k['width'], 'at': k['at'], 'who': k['what'], **({'kind': 'list'} if k.get('kind') else {})} for k in NECKS if k['id'] == s['id']]}
        if not s.get('choke'):
            row['open'] = True
        steps.append(row)
    head = {
        'about': 'The story of Alola as roads that are shut, in the form tools/regions/flood.mjs reads. The tiles are the marks and areas choke-<id> or choke-<id>-<more> on the maps. Written by atlas_make.py: '
                 'goal and beyond name whole maps, the plans may add a mark or a tile. Beside the words flood.mjs knows: `necks` says where each choke stands and how wide it is (kind "list": no tile, the ticket desk does not sell the crossing yet), `open` marks a step '
                 'that shuts nothing, `links` are boats, lifts and holes with the number of the step after which they go, `rides` are blocks no move clears, `shut` says which way stays closed for want of a ride.',
        'prefix': 'Alola', 'start': 'HauoliMarina fly-landing',
        'moves': {'SMASH': ids.index('hala') + 1, 'SURF': ids.index('lana') + 1, 'STRENGTH': ids.index('lusamine') + 1},
        'rides': {'MUDSDALE': ids.index('mudsdale') + 1, 'SHARPEDO': ids.index('acerola') + 1},
        'steps': steps,
        'opens': {short(m): n for n, ms in enumerate(table) for m in ms if n and m not in PAST},
        'links': [{'kind': x['kind'], 'from': '%s %s' % (short(x['a']), x['spotA']), 'to': '%s %s' % (short(x['b']), x['spotB']) if x['b'] else 'KANTO',
                   'open': ids.index(x['opens']) + 1 if x['opens'] else 0, 'note': x['note'], **({'list': True} if x.get('list') else {})} for x in LINKS],
        'shut': [{'between': [short(a), short(b)], 'open': ids.index(s) + 1, 'by': by} for a, b, s, by in SHUT],
        'letsOut': {},
    }
    out_ = []
    for k, v in head.items():
        if isinstance(v, list):
            out_.append(' %s: [\n%s\n ]' % (json.dumps(k), ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in v)))
        else:
            out_.append(' %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)))
    with open(os.path.join(HERE, 'chokes.json'), 'w', encoding='utf8', newline='\n') as f:
        f.write('{\n' + ',\n'.join(out_) + '\n}\n')


def why(a, b):
    r = holds.SIDES.get((a[5:], b[5:])) or holds.SIDES.get((b[5:], a[5:]))
    return ' (%s)' % r if r else ''


def main():
    errors = build()
    errors = errors or check()
    if errors:
        print('\n'.join(errors), '\n%d errors, nothing written' % len(errors))
        return 1
    table = prove()[1]
    ids = [s['id'] for s in PATH['steps']]
    batches = [dict(id=b, places=ps, maps=[m['name'] for p in ps for m in MAPS.values() if m['place'] == p]) for b, ps in BATCHES]
    all_ = [m for b in batches for m in b['maps']]
    if sorted(all_) != sorted(MAPS):
        print('the batches do not hold each map once, nothing written')
        return 1
    rows = [{k: m[k] for k in ('name', 'place', 'kind', 'size', 'sheet', 'memorable', 'id', 'layout', 'joins', 'doors', 'ours', 'holds', 'spots', 'fly', 'colour')
             if m[k] or k not in ('ours', 'holds', 'spots', 'fly', 'colour')} for m in MAPS.values()]
    counts = tally()
    by, layouts = {m['id']: m for m in MAPS.values()}, {m['layout']: m['size'][0] * m['size'][1] for m in MAPS.values()}
    users = {}
    for m in MAPS.values():
        users.setdefault(m['sheet'][1], []).append(m['name'][5:])
    with open(os.path.join(HERE, 'atlas.json'), 'w', encoding='utf8', newline='\n') as f:
        head = {'region': 'ALOLA', 'start': 'MAP_' + words(START), 'within': WITHIN, 'leftOut': LEFT_OUT, 'sheetGaps': GAPS, 'counts': counts,
                'sides': [{'between': list(k), 'why': v} for k, v in holds.SIDES.items()],
                'links': [dict(x, a=MAPS[x['a']]['id'], b=MAPS[x['b']]['id'] if x['b'] else 'KANTO') for x in LINKS], 'batches': batches}
        f.write('{\n' + ''.join(' %s: %s,\n' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in head.items()))
        f.write(' "maps": [\n' + ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in rows) + '\n ]\n}\n')
    chokes_file(table)
    text = ['# The atlas of Alola', '', 'Made by `atlas_make.py`; do not edit. %d maps on %d layouts for %d places, %d joins, %d doors, %d links, about %d screens of ground.' % (
        len(MAPS), len(layouts), len({m['place'] for m in MAPS.values()}), len(JOINS), len(DOORS), len(LINKS), sum(layouts.values()) // 150), '',
        'Sizes are in tiles. A join reads: side, neighbour, the opening on this map, what the road is made of at the border (in the words of the set of each side, at least two',
        'tiles deep), and the offset of the neighbour. A door `lift` is one end of a lift: the script asks for the floor. Pads in one map (the',
        'castle, the desert) are doors that lead to the same map. Places the notes name: Plans/regions/ALOLA.md, "Places by kind".', '',
        'The one thing of a map is what a player tells a friend about the place: it fills a third of a screen, leaning on water, a wall or trees. Up to 6 columns or',
        'rows along any side may be solid trees, rock or water: the size is the outside, not the amount to fill.', '',
        '**[ours]** marks a map the notes do not name, with the reason. "Holds" is what must have its place on the ground beside doors and exits, (M) behind a block for MACHAMP,',
        '(T) behind rocks for TAUROS or ROCK SMASH, (L) over water, LAPRAS or SURF, (S) behind rocks in the water, SHARPEDO, (D) behind rubble, MUDSDALE. The counts of items and',
        'trainers are read off the lists of the notes; items there include what is given and what is hidden. "Spots" are names the ground must set.', '',
        'A choke point is a wall with one hole in it: the spot covers the hole from side to side, solid things stand on both sides, and no ledge, water or meadow',
        'leads round it. Left out: ' + '; '.join('%s (%s)' % kv for kv in LEFT_OUT.items()) + '.', '',
        '## Choke points', '', '| Step | Where | At | Spot | Tiles | Who |', '|---|---|---|---|---|---|']
    for n in sorted(NECKS, key=lambda n: ids.index(n['id'])):
        text.append('| %d %s | %s | %s | `%s` | %s | %s |' % (ids.index(n['id']) + 1, n['id'], n['map'], n['at'], n['spot'], n['width'] or 'list', n['what']))
    text += ['', '## Shut for want of a ride, or by the story', ''] + ['- %s and %s, until step %d %s: %s' % (a, b, ids.index(s) + 1, s, by_) for a, b, s, by_ in SHUT]
    text += ['', '## Links: the story\'s work, no warps of the ground', ''] + ['- %s: %s `%s` to %s, %s. %s' % (
        x['kind'], x['a'], x['spotA'], '%s `%s`' % (x['b'], x['spotB']) if x['b'] else 'KANTO', 'after step %d %s' % (ids.index(x['opens']) + 1, x['opens']) if x['opens'] else 'from the start', x['note']) for x in LINKS]
    text += ['', '## What each step opens', ''] + ['- %s: %s' % ('from the start' if n == 0 else 'after step %d %s' % (n, ids[n - 1]), ', '.join(m[5:] for m in ms)) for n, ms in enumerate(table) if ms]
    text += ['', '## The sets, and the maps on each', '', 'Every set of open country holds the same warm sand path, lawn and tall grass; the paving of a town ends two tiles before a border, but for',
             'borders between two towns. What a border is made of stands at each join, and both sets hold it. A room is laid on the general set `Building`, open country and caves on the grass and rock of Hoenn.', '']
    text += ['- **%s**: %s' % (s, ', '.join(sorted(users[s]))) for s in sorted(users)]
    text += ['', '## What is still missing in the sets', '']
    for s, what in GAPS.items():
        text.append('- **%s**: %s. Maps: %s' % (s, what, ', '.join(m['name'][5:] for m in MAPS.values() if m['sheet'][1] == s)))
    for b in batches:
        text += ['', '## Batch %s (%d maps)' % (b['id'], len(b['maps']))]
        for p in b['places']:
            text += ['', '### ' + p]
            if p in counts:
                text.append('The notes count: ' + '; '.join('%s%d items, %d trainers' % ('' if k == 'everywhere' else k + ' ', c['items'], c['trainers']) for k, c in counts[p].items()) + '.')
            for m in (m for m in MAPS.values() if m['place'] == p):
                sheet = m['sheet'][1]
                text.append('- **%s**%s %s %dx%d, %s%s: %s' % (m['name'], ' [ours]' if m['ours'] else '', m['kind'], *m['size'], sheet, ', shares `%s`' % m['layout'] if m['shared'] else '', m['memorable']))
                text += ['  - ours: ' + m['ours']] if m['ours'] else []
                text += ['  - colour: ' + m['colour']] if m['colour'] else []
                text += ['  - holds: ' + '; '.join(m['holds'])] if m['holds'] else []
                text += ['  - %s: %s, %d-%d on %s, offset %d%s' % (j['side'], by[j['map']]['name'], j['from'], j['to'], j['road'], j['offset'], why(m['name'], by[j['map']]['name'])) for j in m['joins']]
                if m['doors']:
                    text.append('  - doors: ' + '; '.join('`%s` to %s `%s`' % (d['door'], by[d['map']]['name'], d['to']) for d in m['doors']))
                text += ['  - choke %s: `%s`, %s, at %s' % (n['id'], n['spot'], '%d wide' % n['width'] if n['width'] else 'no tile', n['at']) for n in NECKS if n['map'] == m['name']]
                free = [s for s in m['spots'] if not s.startswith('choke-')]
                text += ['  - spots: ' + ', '.join('`%s`' % s for s in free)] if free else []
    text += ['', '## Places inside another map', ''] + ['- %s: %s' % kv for kv in WITHIN.items()]
    with open(os.path.join(HERE, 'ATLAS.md'), 'w', encoding='utf8', newline='\n') as f:
        f.write('\n'.join(text) + '\n')
    print(text[2])
    print('%d maps are ours; %d named spots; FLY lands on %d maps' % (sum(bool(m['ours']) for m in MAPS.values()), sum(len(m['spots']) for m in MAPS.values()), sum(m['fly'] for m in MAPS.values())))
    print('sets in use: %d of ours, %d of KALOS' % (sum(s.startswith('Alola') for s in users), sum(s.startswith('Kalos') for s in users)))
    for row in tight():
        print('tight: ' + row)
    for b in batches:
        print('batch %s: %d maps' % (b['id'], len(b['maps'])))
    print('proof: %d steps; opened by each: %s' % (len(ids), ' '.join('%s+%d' % ('start' if n == 0 else ids[n - 1], len(ms)) for n, ms in enumerate(table) if ms)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
