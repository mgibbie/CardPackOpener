"""The atlas of KALOS: which maps there are, how large, how they join, which door leads where.

    python -B tools/regions/KALOS/ground/atlas_make.py     writes atlas.json and ATLAS.md, only when every check passes

Places and how they join come from Plans/regions/KALOS.md. Every size, offset, street plan and room is our own design, in tiles
of 16 px (a screen is 15 x 10). Nothing here is measured off a game's map."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(HERE, '..', '..', '..', 'mapkit', 'sheets')
NOTES = os.path.join(HERE, '..', '..', '..', '..', 'Plans', 'regions', 'KALOS.md')
MAPS, JOINS, DOORS, AT = {}, [], [], {}
BACK = {'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left'}
START = 'KalosVanivilleTown'


def words(n):
    """KalosTerminusCave_2FRight -> KALOS_TERMINUS_CAVE_2F_RIGHT, KalosRoute4 -> KALOS_ROUTE4"""
    n = re.sub(r'([a-z])([A-Z])', r'\1_\2', n)
    n = re.sub(r'([0-9])([A-Z])(?=[a-z])', r'\1_\2', n)
    return re.sub(r'([0-9]F)([A-Z])', r'\1_\2', n).upper()


def kebab(n):
    return words(n).replace('_', '-').lower()


def out(name, place, kind, w, h, sheet, memo, at=None):
    """a map in the open or a cave; `at` only where a group is planned on one grid (Lumiose)"""
    assert name not in MAPS, name
    plain = isinstance(sheet, str) and ':' not in sheet
    MAPS[name] = dict(name=name, place=place, kind=kind, size=[w, h], sheet=['hoenn', sheet] if plain else sheet, memorable=memo, shared=None)
    if at:
        AT[name] = at


def join(a, side, b, a_lo, b_lo, width):
    """b lies on this side of a; the way over begins at tile a_lo of a's edge and tile b_lo of b's"""
    JOINS.append((a, side, b, a_lo, b_lo, width))


def grid(a, side, b, lo, width):
    """the same for two maps with a place on one grid: lo is the grid's own number"""
    k = 0 if side in ('up', 'down') else 1
    x, y, p, q = AT[a], AT[b], MAPS[a]['size'], MAPS[b]['size']
    touch = {'up': y[1] + q[1] == x[1], 'down': x[1] + p[1] == y[1], 'left': y[0] + q[0] == x[0], 'right': x[0] + p[0] == y[0]}
    assert touch[side], '%s and %s do not touch' % (a, b)
    join(a, side, b, lo - x[k], lo - y[k], width)


def door(a, da, b, db='mat'):
    DOORS.append((a, da, b, db))


def inside(name):
    """one of the sets for rooms, see ROOM_SHEETS"""
    return ['hoenn', 'Kalos' + name, 'Building']


# rooms that several buildings share: one layout, one plan, several maps
HOUSE, CENTER = ['hoenn', 'KalosRooms', 'Building'], ['hoenn', 'KalosCenter', 'Building']
SHOP, GATE, HALL = ['hoenn', 'KalosShop', 'Building'], ['sinnoh', 'Pasos', 'Building'], ['sinnoh', 'LilycoveMuseum', 'Building']
COMMON = {
    'COTTAGE': (9, 8, 'house', HOUSE, 'white walls with timber, a round table with a red checked cloth by the stove'),
    'HOUSE': (11, 9, 'house', HOUSE, 'yellow walls, a long table and a wall of books'),
    'PARLOUR': (11, 8, 'house', HOUSE, 'green stripes, two armchairs on a rug before the fire'),
    'STONE_HOUSE': (10, 9, 'house', HOUSE, 'stone walls, copper pans beside a hearth'),
    'FAMILY_HOUSE': (11, 9, 'house', HOUSE, 'racing cups behind glass beside the stairs'),
    'NEIGHBOURS': (11, 9, 'house', HOUSE, 'a long table with chairs pulled out for guests, the stairs behind it'),
    'HEALER': (11, 8, 'house', HOUSE, 'a healing machine between racks of bottles'),
    'LOFT': (9, 8, 'house', HOUSE, 'a bed under the slope of the roof'),
    'CAFE': (12, 9, 'house', inside('Cafe'), 'a zinc counter and small round tables'),
    'RESTAURANT': (15, 10, 'house', inside('Cafe'), 'white cloths, and room in the middle for a fight'),
    'BOUTIQUE': (11, 9, 'mart', inside('Boutique'), 'a mirror taller than you between the clothes rails'),
    'STORE': (11, 8, 'mart', SHOP, 'a stand of POKé BALLS right of the door'),
    'BOTTLE_SHOP': (11, 8, 'mart', SHOP, 'a whole wall of bottles, a low rack before it'),
    'OFFICE': (13, 9, 'house', inside('Office'), 'desks in rows and one that is far too tidy'),
    'HOTEL_LOBBY': (15, 10, 'house', inside('Hotel'), 'the front desk with its board of keys'),
    'HOTEL_ROOMS': (15, 10, 'house', inside('Hotel'), 'a corridor with a carpet and three open rooms'),
    'CENTER': (15, 10, 'center', CENTER, 'the nurse in the middle, the fitting room left, the shop counters right'),
    'GATE_WE': (13, 8, 'gate', GATE, 'a guard behind the counter and a board with the weather'),
    'GATE_SN': (11, 10, 'gate', GATE, 'a guard behind the counter and a board with the weather'),
    'QUIZ_FLOOR': (15, 14, 'gym', inside('Prism'), 'three doors under one great screen'),
    'SAFARI_MEADOW': (17, 13, 'wild place', ['hoenn', 'KalosTown'], 'a round meadow with one tree in the middle'),
}


# shops as big as a common one, but furnished with what they sell, on a plan of their own
FITTED = {
    'KalosCyllageCity_BicycleShop': ('Shop', "two bicycles for sale, and a third whose wheel a boy keeps turning"),
    'KalosLumioseCity_StoneEmporium': ('Shop', "stones on velvet under glass"),
    'KalosLumioseCity_Herboriste': ('Shop', "bunches of bitter herbs over the jars"),
    'KalosLumioseCity_LotoIdCenter': ('Stall', "the wheel of the daily draw, taller than its owner"),
    'KalosLumioseCity_JuiceShoppe': ('Stall', "three glass tanks of juice, and crates of fruit"),
    'KalosLumioseCity_GaletteStand': ('Stall', "the hot irons, and four clocks that have stopped"),
    'KalosLumioseCity_CoiffureClips': ('Boutique', "mirrors with lamps, a red chair before each"),
    'KalosLumioseCity_FriseurFurfrou': ('Boutique', "a FURFROU on the table, half done"),
}


def room(name, place, layout, memo=None):
    """a map that uses one of the shared rooms"""
    assert name not in MAPS, name
    w, h, kind, sheet, m = COMMON[layout]
    if name in FITTED:
        fit, memo = FITTED[name]
        sheet, layout = inside(fit), None
    MAPS[name] = dict(name=name, place=place, kind=kind, size=[w, h], sheet=sheet, memorable=memo or m, shared=layout)
    return name


def shared(town, place, rname, layout, memo=None):
    n = room('%s_%s' % (town, rname), place, layout, memo)
    door(town, kebab(rname) + '-door', n)
    return n


def own(name, place, kind, w, h, sheet, memo):
    out(name, place, kind, w, h, sheet, memo)
    return name


def center(town, place, rname='PokemonCenter'):
    return shared(town, place, rname, 'CENTER')


def two(town, place, rname, memo=None, up=None, layout='FAMILY_HOUSE'):
    """a house with a room upstairs"""
    n = shared(town, place, rname, layout, memo)
    door(n, 'stairs', room(n + '_2F', place, 'LOFT', up), 'stairs')


def hotel(town, place, rname, memo=None):
    n = shared(town, place, rname, 'HOTEL_LOBBY', memo)
    door(n, 'stairs', room(n + '_2F', place, 'HOTEL_ROOMS'), 'stairs')


def gate(name, place, first, second, flat):
    """a gate house. flat: first lies west and second east; else first south and second north. Each is (map, door)"""
    room(name, place, 'GATE_WE' if flat else 'GATE_SN')
    for (a, d), side in zip((first, second), ('west', 'east') if flat else ('south', 'north')):
        door(a, d, name, side)


# the sheets of the rooms: what each one holds, for whoever draws a room (all beside `Building`; letters and things: tools/mapkit letters, stamps)
ROOM_SHEETS = {
    'KalosCafe': 'a cafe, a restaurant with white cloths, and the same cafe all in red for LYSANDRE',
    'KalosBoutique': 'a clothes shop, BOUTIQUE COUTURE and the two hairdressers',
    'KalosOffice': 'offices, a newspaper, the black office, a studio with its stage, the BATTLE INSTITUTE\'s courts',
    'KalosHotel': 'a marble lobby, corridors and suites, and the plain hotels of the small towns',
    'KalosCourt': 'PARFUM PALACE inside: gold and ivory walls, mirrors, chandeliers, a wide stair, a bed with a roof, the garden seen from above',
    'KalosKeep': 'SHABBONEAU CASTLE in bare stone, and the BATTLE CHATEAU in green and wood',
    'KalosLaboratory': 'SYCAMORE\'s laboratory, the FOSSIL LAB, and the light rooms of the HQ',
    'KalosLysandre': 'LYSANDRE LABS and the HQ\'s basement, red and black: arrow floors, cells, tubes, the great root',
    'KalosStation': 'railway and monorail halls: brown brick, ticket gates, a platform edge, trains, the sea behind glass',
    'KalosAquarium': 'tanks from floor to ceiling, blue light, a glass tunnel, the big golden MAGIKARP',
    'KalosPrism': 'inside PRISM TOWER: steel, yellow lights, screens, quiz doors',
    'KalosGymweb': 'SANTALUNE\'s gym: a gallery of photographs, and the web hall',
    'KalosGymrock': 'CYLLAGE\'s gym: a climbing wall with a waterfall',
    'KalosGymrink': 'SHALOUR\'s gym: a roller rink with rails',
    'KalosGymtree': 'COUMARINE\'s gym: a hollow tree with ropes',
    'KalosGymdoll': 'LAVERRE\'s gym: a doll\'s house grown large',
    'KalosGymstars': 'ANISTAR\'s gym: a plain room, and paths of light in the night',
    'KalosGymice': 'SNOWBELLE\'s gym: floors of ice that turn',
    'KalosPowerhouse': 'POWER PLANT and BALL FACTORY inside: belts that carry, pipes, coils, the great core',
    'KalosLeague': 'the League\'s castle and the gate before VICTORY ROAD: chambers of fire, water, iron, dragons and light',
    'KalosMaison': 'BATTLE MAISON: a theatre in purple and gold, its counters and its stage',
    'KalosRuin': 'LOST HOTEL, the north: torn wallpaper, broken beds, painted walls, a ballroom',
    'KalosKitchen': 'LOST HOTEL, the south: a dead kitchen and its cellar',
    'KalosHaunt': 'the SCARY HOUSE of Route 14',
    'KalosTower': 'TOWER OF MASTERY inside: pale stone, the giant statue, a ramp, the roof in the sky',
    'KalosShop': 'shops: balls, bottles, bicycles, herbs, stones',
    'KalosStall': 'the lottery office, the juice bar and the GALETTE STAND',
}

# ------------------------------------------------------------------ A. Vaniville to Santalune, and Routes 4 and 22
P = 'Vaniville Town'; V = 'KalosVanivilleTown'
out(V, P, 'town', 30, 24, 'KalosTown', 'your new home beside a stable, with a RHYHORN asleep before the door')
two(V, P, 'GracesHouse', 'GRACE\'s racing cups on the shelf', 'your guest room, the boxes still shut')
two(V, P, 'RivalsHouse', 'two chairs always pulled out for the neighbours', 'your rival\'s room under the same slope', 'NEIGHBOURS')
shared(V, P, 'WestHouse', 'COTTAGE')
P = 'Route 1'; R1 = 'KalosRoute1'
out(R1, P, 'route', 24, 22, 'KalosTown', 'an avenue of flower beds where the town lets go of you')
P = 'Aquacorde Town'; AQ = 'KalosAquacordeTown'
out(AQ, P, 'town', 36, 28, 'KalosTown', 'the terrace cafe above the river and the long stone bridge')
shared(AQ, P, 'BallShop', 'STORE')
shared(AQ, P, 'PotionShop', 'BOTTLE_SHOP')
shared(AQ, P, 'HealersShop', 'HEALER')
shared(AQ, P, 'StairHouse', 'STONE_HOUSE')
P = 'Route 2'; R2 = 'KalosRoute2'
out(R2, P, 'route', 40, 26, 'KalosCity', 'the first tall grass, in a clearing below the wood\'s dark edge')
P = 'Santalune Forest'; SF = 'KalosSantaluneForest'
out(SF, P, 'wild place', 48, 40, 'KalosForest', 'shafts of light in a hall of old trees')
P = 'Route 3'; R3 = 'KalosRoute3'
out(R3, P, 'route', 36, 40, 'KalosCity', 'a pond with the city\'s roofs behind it')
P = 'Santalune City'; SC = 'KalosSantaluneCity'
out(SC, P, 'city', 52, 44, 'KalosCity', 'the fountain with its ROSELIA in the round square')
center(SC, P)
shared(SC, P, 'Boutique', 'BOUTIQUE')
shared(SC, P, 'Cafe', 'CAFE')
shared(SC, P, 'WestHouse', 'COTTAGE')
shared(SC, P, 'FountainWestHouse', 'HOUSE')
shared(SC, P, 'FountainEastHouse', 'STONE_HOUSE')
own(SC + '_School', P, 'hall', 13, 11, ['hoenn', 'PokemonSchool', 'Building'], 'one long blackboard, and eight single desks that face it')
door(SC, 'school-door', SC + '_School')
own(SC + '_Gym', P, 'gym', 17, 12, inside('Gymweb'), 'a gallery of photographs, with a pole down through the floor')
own(SC + '_GymWebHall', P, 'gym', 23, 25, inside('Gymweb'), 'a spider\'s web as big as the hall, walked on its threads')
door(SC, 'gym-door', SC + '_Gym'); door(SC + '_Gym', 'pole', SC + '_GymWebHall', 'pole'); door(SC + '_Gym', 'photograph', SC + '_GymWebHall', 'photograph')
P = 'Route 4'; R4 = 'KalosRoute4'
out(R4, P, 'route', 45, 60, 'KalosPalace', 'clipped gardens in patterns round a great fountain')
P = 'Route 22'; R22 = 'KalosRoute22'
out(R22, P, 'route', 75, 36, 'KalosRoutes', 'steps of ledges beside a waterfall, the League\'s gate at the end')
P = 'Chamber of Emptiness'; CE = 'KalosChamberOfEmptiness'
out(CE, P, 'cave', 17, 24, 'KalosCrystal', 'a bare round room with one stone in the exact middle')
door(R22, 'waterfall-cave', CE, 'mouth')
join(V, 'up', R1, 13, 10, 4)
join(R1, 'up', AQ, 9, 16, 4)
join(AQ, 'up', R2, 14, 18, 4)
join(R2, 'up', SF, 19, 22, 3)
join(SF, 'up', R3, 8, 24, 3)
join(R3, 'up', SC, 14, 26, 4)
join(SC, 'up', R4, 12, 20, 4)
join(SC, 'right', R22, 20, 16, 4)

# ------------------------------------------------------------------ B. Lumiose, on one grid: a rim street round the tower, five avenues in
P = 'Lumiose City'; L = 'KalosLumioseCity'
NW, NE, SW, SE = (L + s for s in ('NorthBoulevardWest', 'NorthBoulevardEast', 'SouthBoulevardWest', 'SouthBoulevardEast'))
RO, MA, JA, HUB = (L + s for s in ('RougePlaza', 'MagentaPlaza', 'JaunePlaza', 'CentricoPlaza'))
AU, HI, ES, VE = (L + s for s in ('AutumnalAvenue', 'HibernalAvenue', 'EstivalAvenue', 'VernalAvenue'))
for n, x, y, w, h, sheet, memo in (
    (NW, -8, 0, 65, 30, 'KalosLandmarks', 'the white museum with its columns, and the station\'s arched door'),
    (RO, 57, 0, 36, 30, 'KalosLumiose', 'the red obelisk before the north gate'),
    (NE, 93, 0, 65, 30, 'KalosLumiose', 'the tall black hotel, a SKIDDO asleep at its door'),
    (MA, -8, 30, 36, 70, 'KalosLumiose', 'the magenta obelisk beside the canal\'s bridge'),
    (AU, 28, 30, 30, 30, 'KalosLumiose', 'plane trees and the red front of CAFé LYSANDRE down an alley'),
    (HUB, 58, 30, 34, 40, 'KalosLandmarks', 'PRISM TOWER over a round of water and light'),
    (HI, 92, 30, 30, 40, 'KalosLumiose', 'lamps all the way to the tower'),
    (JA, 122, 30, 36, 70, 'KalosLumiose', 'the yellow obelisk above the canal\'s stairs'),
    (ES, 28, 60, 30, 40, 'KalosLumiose', 'the newspaper\'s clock over the parasols'),
    (VE, 58, 70, 34, 30, 'KalosLumiose', 'shop windows on both sides, the tower at the end'),
    (SW, -8, 100, 74, 30, 'KalosLumiose', 'the blue obelisk, and cafes shoulder to shoulder'),
    (SE, 66, 100, 84, 30, 'KalosLumiose', 'the professor\'s laboratory behind its railing, the green obelisk by the gate')):
    out(n, P, 'city', w, h, sheet, memo, (x, y))
grid(NW, 'right', RO, 12, 5); grid(RO, 'right', NE, 12, 5)
grid(NW, 'down', MA, 6, 4); grid(MA, 'down', SW, 6, 4)
grid(NE, 'down', JA, 136, 4); grid(JA, 'down', SE, 136, 4)
grid(SW, 'right', SE, 112, 5)
grid(NW, 'down', AU, 40, 4); grid(AU, 'right', HUB, 45, 4)
grid(NE, 'down', HI, 105, 4); grid(HI, 'left', HUB, 45, 4)
grid(SW, 'up', ES, 40, 4); grid(ES, 'right', HUB, 63, 4)
grid(SE, 'up', VE, 73, 4); grid(VE, 'up', HUB, 73, 4)
grid(AU, 'left', MA, 52, 2)


def lum(street, rname, layout, memo=None):
    """a building of Lumiose is named after the city, not after its street"""
    door(street, kebab(rname) + '-door', room(L + '_' + rname, 'Lumiose City', layout, memo))


def floors(stem, place, kind, sheet, sizes, street, dname):
    """a building's own floors, joined by stairs. The lift's panel is a script's work; the stairs are always there."""
    before = None
    for label, w, h, memo in sizes:
        n = own(stem + '_' + label, place, kind, w, h, sheet, memo)
        if before:
            door(before, 'stairs-up', n, 'stairs-down')
        else:
            door(street, dname, n)
        before = n


lum(SE, 'SouthPokemonCenter', 'CENTER'); lum(MA, 'MagentaPokemonCenter', 'CENTER'); lum(NE, 'NorthPokemonCenter', 'CENTER')
floors(L + '_SycamoresLab', P, 'hall', inside('Laboratory'), (
    ('1F', 17, 12, 'pictures of every MEGA EVOLUTION known so far'), ('2F', 17, 12, 'machines, and a garden behind glass'),
    ('3F', 15, 11, 'the professor\'s desk under the skylight')), SE, 'sycamores-lab-door')
own(L + '_PRVideoStudio', P, 'hall', 15, 10, inside('Office'), 'a stage with a painted sky and one camera')
door(SW, 'pr-video-studio-door', L + '_PRVideoStudio')
lum(SE, 'CoiffureClips', 'BOUTIQUE')
lum(SW, 'RestaurantLeNah', 'RESTAURANT', 'the paint is new, the cloths are not')
lum(SW, 'CafeIntroversion', 'CAFE', 'every table has just one chair')
lum(SE, 'CafeSoleil', 'CAFE', 'film posters, and DIANTHA\'s table by the window')
lum(SW, 'CafeShutterbug', 'CAFE', 'photographs on strings above the tables')
lum(VE, 'StoneEmporium', 'STORE')
lum(VE, 'Herboriste', 'STORE')
lum(VE, 'FriseurFurfrou', 'BOUTIQUE')
own(L + '_BoutiqueCouture', P, 'mart', 17, 11, inside('Boutique'), 'a guard at the door and prices nobody says aloud')
door(VE, 'boutique-couture-door', L + '_BoutiqueCouture')
floors(L + '_LumiosePress', P, 'house', inside('Office'), (
    ('1F', 15, 10, 'yesterday\'s front page, framed'), ('2F', 15, 10, 'ALEXA\'s desk under a hill of paper')), ES, 'lumiose-press-door')
lum(ES, 'LotoIdCenter', 'STORE')
lum(ES, 'CafeRouleau', 'CAFE')
lum(AU, 'PokeBallBoutique', 'STORE', 'one ball to a cushion')
lum(AU, 'JuiceShoppe', 'STORE')
lum(AU, 'RestaurantLeYeah', 'RESTAURANT', 'candles, and a waiter for every table')
lum(HI, 'RestaurantLeWow', 'RESTAURANT', 'a chandelier over the only free table')
lum(HI, 'CafeUltimo', 'CAFE')
floors(L + '_CafesOffice', P, 'house', inside('Office'), (
    ('1F', 13, 9, 'a porter who knows every name'), ('4F', 13, 9, 'a room full of coffee samples')), HI, 'cafes-office-door')
lum(NE, 'GaletteStand', 'STORE')
lum(NW, 'CafeTriste', 'CAFE', 'rain painted on the window')
lum(NE, 'CafeAction', 'CAFE', 'fencing swords crossed over the counter')
own(L + '_BattleInstitute', P, 'hall', 17, 13, inside('Office'), 'two halves, single and double, and a scoreboard between')
door(NW, 'battle-institute-door', L + '_BattleInstitute')
floors(L + '_BlackOffice', P, 'house', inside('Office'), (
    ('1F', 13, 9, 'black marble and nobody at the desk'), ('2F', 13, 9, 'a light that goes out when you come in'),
    ('3F', 13, 9, 'one HEX MANIAC and no reason for her')), NE, 'black-office-door')
lum(NW, 'NorthOffice', 'OFFICE')
lum(RO, 'SushiHighRoller', 'RESTAURANT', 'plates that go round on a little river')
own(L + '_LookerBureau', P, 'house', 13, 10, HOUSE, 'an old sofa, a full board of clues, a bed for ESPURR')
door(RO, 'looker-bureau-door', L + '_LookerBureau')
lum(MA, 'CanalHouse', 'STONE_HOUSE'); lum(JA, 'TerraceHouse', 'HOUSE'); lum(JA, 'CornerHouse', 'PARLOUR')

T = 'KalosPrismTower'; P = 'Prism Tower'
own(T + '_1F', P, 'gym', 15, 12, inside('Prism'), 'BONNIE before the lift, arms spread')
door(HUB, 'prism-tower-door', T + '_1F')
prev = T + '_1F'
for k in (2, 3, 4, 5):
    n = room('%s_%dF' % (T, k), P, 'QUIZ_FLOOR')
    door(prev, 'stairs-up', n, 'stairs-down'); prev = n
own(T + '_Top', P, 'gym', 17, 16, inside('Prism'), 'CLEMONT\'s workshop floor with the whole city below the glass')
door(prev, 'stairs-up', T + '_Top', 'stairs-down')
floors('KalosLumioseMuseum', 'Lumiose Museum', 'hall', HALL, (
    ('1F', 30, 14, 'the desk with the audio guides, and a hall of landscapes'), ('2F', 30, 14, 'portraits that all look one way'),
    ('3F', 30, 14, 'one very large picture, alone on its wall')), NW, 'museum-door')
floors('KalosHotelRichissime', 'Hotel Richissime', 'hall', inside('Hotel'), (
    ('Lobby', 28, 13, 'a marble floor so clean it shows you'), ('2F', 28, 12, 'a long red carpet and doors that all want something'),
    ('3F', 28, 12, 'a cleaning cart in the middle of the way'), ('4F', 28, 12, 'a wedding party that lost its rings'),
    ('5F', 28, 12, 'the grand suites, and a very quiet corridor')), NE, 'hotel-richissime-door')
ST = own('KalosLumioseStation', 'Lumiose Station', 'hall', 28, 20, inside('Station'), 'the TMV behind the ticket gates')
door(NW, 'station-door', ST)

P = 'Lysandre Café and Lysandre Labs'; LL = 'KalosLysandreLabs'
own(LL + '_Cafe', P, 'house', 15, 10, inside('Cafe'), 'everything red, and a bookcase nobody reads')
own(LL + '_B1F', P, 'hall', 45, 36, inside('Lysandre'), 'floors of arrows that carry you off')
own(LL + '_B2F', P, 'hall', 17, 22, inside('Lysandre'), 'cells, and somebody very tall in one of them')
own(LL + '_B3F', P, 'hall', 17, 22, inside('Lysandre'), 'two buttons, one red, one blue')
own(LL + '_HiddenFloor', P, 'hall', 28, 20, inside('Lysandre'), 'the EXPANSION SUIT\'s empty stand')
door(AU, 'cafe-lysandre-door', LL + '_Cafe'); door(LL + '_Cafe', 'bookcase', LL + '_B1F', 'lift')
door(LL + '_B1F', 'far-lift', LL + '_B2F', 'lift'); door(LL + '_B2F', 'stairs-down', LL + '_B3F', 'stairs-up')
door(LL + '_B1F', 'locked-lift', LL + '_HiddenFloor', 'lift')
for k in 'abc':
    door(LL + '_B1F', 'pad-%s1' % k, LL + '_B1F', 'pad-%s2' % k)

# ------------------------------------------------------------------ C. Camphrier and the river road
P = 'Route 5'; R5 = 'KalosRoute5'
out(R5, P, 'route', 75, 40, 'KalosRoutes', 'a slope of purple flowers under the skaters\' ramps')
P = 'Camphrier Town'; CA = 'KalosCamphrierTown'
out(CA, P, 'town', 45, 44, 'KalosTown', 'old walls round a town that shrank inside them')
center(CA, P); shared(CA, P, 'CassiussHouse', 'HOUSE', 'the PC with the whole storage system in it')
hotel(CA, P, 'HotelCamphrier'); shared(CA, P, 'NorthWestHouse', 'STONE_HOUSE')
P = 'Shabboneau Castle'; SH = 'KalosShabboneauCastle'
out(SH, P, 'wild place', 30, 24, 'KalosCastle', 'a small proud castle that has sold its furniture')
own(SH + '_1F', P, 'hall', 17, 12, inside('Keep'), 'light squares on the wall where pictures hung')
own(SH + '_2F', P, 'hall', 17, 12, inside('Keep'), 'the lord\'s table, laid for one')
own(SH + '_Bedroom', P, 'house', 9, 9, inside('Keep'), 'a bed far too big for the room')
door(SH, 'castle-door', SH + '_1F'); door(SH + '_1F', 'stairs-up', SH + '_2F', 'stairs-down'); door(SH + '_2F', 'bedroom', SH + '_Bedroom')
P = 'Route 7'; R7 = 'KalosRoute7'
out(R7, P, 'route', 90, 24, 'KalosCastle', 'SNORLAX asleep across the bridge')
own('KalosDayCare', 'The Day Care', 'house', 13, 9, HOUSE, 'two baskets by the door to the yard')
door(R7, 'day-care-door', 'KalosDayCare')
BF = 'KalosBerryField'
out(BF, 'The berry field', 'wild place', 30, 22, 'KalosCastle', 'six rows of six soft plots')
shared(BF, 'The berry field', 'Farmhouse', 'COTTAGE')
P = 'Battle Chateau'; BC = 'KalosBattleChateau'
own(BC, P, 'hall', 45, 20, inside('Keep'), 'the round lounge with every rank\'s colours')
own(BC + '_WestRoom', P, 'hall', 15, 13, inside('Keep'), 'a carpet that marks where a noble stands')
own(BC + '_EastRoom', P, 'hall', 15, 13, inside('Keep'), 'windows on the river, and a carpet for two')
door(R7, 'battle-chateau-door', BC); door(BC, 'west-room', BC + '_WestRoom'); door(BC, 'east-room', BC + '_EastRoom')
P = 'Route 6'; R6 = 'KalosRoute6'
out(R6, P, 'route', 60, 44, 'KalosPalace', 'an avenue as straight as a ruler, wild grass behind both rows of trees')
P = 'Parfum Palace'; PP = 'KalosParfumPalace'
out(PP, P, 'wild place', 36, 26, 'KalosPalace', 'gilded gates and a front of a hundred windows')
own(PP + '_1F', P, 'hall', 45, 24, inside('Court'), 'the mirror hall')
own(PP + '_2F', P, 'hall', 45, 20, inside('Court'), 'the balcony over the garden')
own(PP + '_Library', P, 'hall', 17, 13, inside('Court'), 'a book about a king from long ago')
own(PP + '_Bedroom', P, 'house', 13, 10, inside('Court'), 'a bed with a roof and curtains')
out(PP + 'Garden', P, 'wild place', 45, 40, 'KalosPalace', 'four hedge mazes round a fountain, and a FURFROU loose in them')
door(PP, 'palace-door', PP + '_1F'); door(PP + '_1F', 'garden-door', PP + 'Garden', 'palace-back-door')
door(PP + '_1F', 'stairs-up', PP + '_2F', 'stairs-down'); door(PP + '_1F', 'library', PP + '_Library'); door(PP + '_2F', 'bedroom', PP + '_Bedroom')
join(CA, 'right', R5, 20, 30, 4)
join(CA, 'left', R7, 22, 6, 4)
join(CA, 'up', SH, 20, 12, 3)
join(R7, 'up', R6, 80, 52, 4)
join(R6, 'up', PP, 8, 16, 4)
join(R7, 'down', BF, 30, 13, 3)

# ------------------------------------------------------------------ D. the coast: Cyllage, Ambrette, Geosenge
CC = 'KalosConnectingCave'
out(CC, 'Connecting Cave', 'cave', 45, 26, 'KalosCrystal', 'a roof black with ZUBAT over the short way')
door(R7, 'cave-mouth-south', CC, 'east-mouth-south'); door(R7, 'cave-mouth-north', CC, 'east-mouth-north')
P = 'Route 8'; R8 = 'KalosRoute8'
out(R8, P, 'route', 48, 52, 'KalosCoast', 'one road on the cliff, one on the sand below it')
door(R8, 'cave-mouth', CC, 'west-mouth')
P = 'Ambrette Town'; AM = 'KalosAmbretteTown'
out(AM, P, 'town', 45, 34, 'KalosCoast', 'a town on two shelves of a cliff')
center(AM, P); hotel(AM, P, 'HotelAmbrette'); shared(AM, P, 'WestHouse', 'COTTAGE')
AA = 'KalosAmbretteAquarium'
own(AA + '_1F', 'Ambrette Aquarium', 'hall', 30, 14, inside('Aquarium'), 'a golden MAGIKARP as big as a door')
own(AA + '_B1F', 'Ambrette Aquarium', 'hall', 30, 14, inside('Aquarium'), 'a tunnel of glass with the sea on both sides')
door(AM, 'aquarium-door', AA + '_1F'); door(AA + '_1F', 'stairs-down', AA + '_B1F', 'stairs-up'); door(AA + '_B1F', 'back-door', R8, 'aquarium-back-door')
own('KalosFossilLab', 'Fossil Lab', 'hall', 28, 13, inside('Laboratory'), 'the machine that wakes old bones')
door(AM, 'fossil-lab-door', 'KalosFossilLab')
P = 'Route 9'; R9 = 'KalosRoute9'
out(R9, P, 'route', 60, 24, 'KalosCoast', 'spikes of rock that only a RHYHORN walks over')
gate(AM + '_Route9Gate', 'Ambrette Town', (AM, 'route-9-gate'), (R9, 'ambrette-gate'), True)
P = 'Glittering Cave'; GC = 'KalosGlitteringCave'
out(GC + '_Passages', P, 'cave', 40, 34, 'KalosCrystal', 'a dark passage one step wide, a glint round each corner')
out(GC + '_Mine', P, 'cave', 40, 26, 'KalosCrystal', 'rails, a tipped cart, and blue crystal to the roof')
door(R9, 'cave-mouth', GC + '_Passages', 'mouth'); door(GC + '_Passages', 'mine-way', GC + '_Mine', 'passages-way')
P = 'Cyllage City'; CY = 'KalosCyllageCity'
out(CY, P, 'city', 75, 56, 'KalosCoast', 'cliffs with doors in them over a harbour of small boats')
center(CY, P); shared(CY, P, 'BicycleShop', 'STORE')
shared(CY, P, 'QuizHouse', 'HOUSE'); shared(CY, P, 'MassageHouse', 'PARLOUR', 'one long couch')
shared(CY, P, 'Boutique', 'BOUTIQUE'); hotel(CY, P, 'HotelCyllage'); shared(CY, P, 'HealingCafe', 'CAFE')
shared(CY, P, 'SouthEastHouse', 'STONE_HOUSE'); shared(CY, P, 'WaterHouse', 'COTTAGE', 'the sea seen through the floor boards')
own(CY + '_Gym', P, 'gym', 25, 36, inside('Gymrock'), 'a cliff indoors, climbed by its coloured holds')
door(CY, 'gym-door', CY + '_Gym'); door(CY, 'cave-mouth', CC, 'north-west-mouth')
P = 'Route 10'; R10 = 'KalosRoute10'
out(R10, P, 'route', 45, 60, 'KalosWood', 'rows and rows of standing stones, older than anybody can say')
P = 'Geosenge Town'; GE = 'KalosGeosengeTown'
out(GE, P, 'town', 45, 34, 'KalosWood', 'three great stones at the end of the only street')
center(GE, P); hotel(GE, P, 'HotelMarineSnow'); shared(GE, P, 'WestCabin', 'COTTAGE')
shared(GE, P, 'StoneHouse', 'STONE_HOUSE'); shared(GE, P, 'SouthHouse', 'HOUSE')
P = 'Team Flare Secret HQ'; HQ = 'KalosFlareHQ'
own(HQ + '_Entrance', P, 'hall', 15, 12, inside('Laboratory'), 'a lift behind a door that was a rock')
own(HQ + '_Corridor', P, 'hall', 45, 20, inside('Laboratory'), 'a corridor of glass with laboratories on both sides')
own(HQ + '_WestLab', P, 'hall', 13, 10, inside('Laboratory'), 'three POKé BALLS on a table, none of them empty')
own(HQ + '_EastLab', P, 'hall', 13, 10, inside('Laboratory'), 'a map of every stone on Route 10')
own(HQ + '_Basement', P, 'hall', 30, 30, inside('Lysandre'), 'the great flower\'s root, and the one who sleeps in it')
door(GE, 'stone-door', HQ + '_Entrance'); door(HQ + '_Entrance', 'lift', HQ + '_Corridor', 'lift')
door(HQ + '_Corridor', 'west-lab', HQ + '_WestLab'); door(HQ + '_Corridor', 'east-lab', HQ + '_EastLab')
door(HQ + '_Corridor', 'stairs-down', HQ + '_Basement', 'stairs-up')
P = 'Route 11'; R11 = 'KalosRoute11'
out(R11, P, 'route', 45, 40, 'KalosHills', 'ledges down a dry hill, sun on the cave\'s mirrors above')
P = 'Reflection Cave'; RC = 'KalosReflectionCave'
out(RC + '_1F', P, 'cave', 60, 34, 'KalosCrystal', 'walls that show you, a step late')
out(RC + '_B1F', P, 'cave', 45, 34, 'KalosCrystal', 'crystals that lean over the way')
out(RC + '_B2F', P, 'cave', 40, 28, 'KalosCrystal', 'a wall of mirrors with a room behind it')
out(RC + '_B3F', P, 'cave', 26, 20, 'KalosCrystal', 'the foot of a shaft of light')
door(R11, 'cave-mouth', RC + '_1F', 'south-mouth'); door(R11, 'slope-mouth', RC + '_B1F', 'slope-mouth')
door(RC + '_1F', 'south-stairs', RC + '_B1F', 'nook-stairs'); door(RC + '_1F', 'east-stairs', RC + '_B1F', 'north-stairs')
door(RC + '_B1F', 'south-west-stairs', RC + '_B2F', 'south-stairs'); door(RC + '_B2F', 'north-stairs', RC + '_B1F', 'far-stairs')
door(RC + '_B1F', 'far-stairs-up', RC + '_1F', 'far-stairs'); door(RC + '_B2F', 'deep-stairs', RC + '_B3F', 'stairs')
join(CY, 'down', R8, 14, 16, 4)
join(R8, 'down', AM, 30, 20, 4)
join(CY, 'up', R10, 10, 30, 4)
join(R10, 'up', GE, 14, 20, 4)
join(GE, 'right', R11, 12, 18, 3)

# ------------------------------------------------------------------ E, F, G. Shalour, the bay, Coumarine, the badlands
P = 'Shalour City'; SL = 'KalosShalourCity'
out(SL, P, 'city', 60, 54, 'KalosIsland', 'a sandbank the tide gives back, and the tower at its end')
center(SL, P); shared(SL, P, 'EastHouse', 'HOUSE'); shared(SL, P, 'WestHouse', 'COTTAGE'); shared(SL, P, 'NextWestHouse', 'PARLOUR')
shared(SL, P, 'BerryTradersHouse', 'STONE_HOUSE', 'berries in jars from floor to ceiling')
own(SL + '_Gym', P, 'gym', 27, 25, inside('Gymrink'), 'a roller rink with rails to ride')
door(SL, 'gym-door', SL + '_Gym'); door(SL, 'cave-mouth', RC + '_1F', 'north-mouth')
P = 'Tower of Mastery'; TM = 'KalosTowerOfMastery'
out(TM, P, 'wild place', 36, 34, 'KalosIsland', 'a tower that fills its own island')
own(TM + '_1F', P, 'hall', 30, 22, inside('Tower'), 'a statue of MEGA LUCARIO that reaches the third floor')
prev = TM + '_1F'
for k, memo in ((2, 'old names cut in the wall of the ramp'), (3, 'a mat where masters kneel'), (4, 'a window on the sandbank')):
    n = own('%s_%dF' % (TM, k), P, 'hall', 17, 13, inside('Tower'), memo)
    door(prev, 'ramp-up', n, 'ramp-down'); prev = n
own(TM + '_Roof', P, 'hall', 15, 13, inside('Tower'), 'nothing round you but sky')
door(TM, 'tower-door', TM + '_1F'); door(prev, 'ramp-up', TM + '_Roof', 'ramp-down')
P = 'Route 12'; R12 = 'KalosRoute12'
out(R12, P, 'route', 75, 44, 'KalosHarbour', 'pasture rails above a white beach')
gate(R12 + '_ShalourGate', P, (SL, 'route-12-gate'), (R12, 'shalour-gate'), True)
shared(R12, 'Baa de Mer Ranch', 'Farmhouse', 'HOUSE', 'a bell for every SKIDDO on the wall')
P = 'Azure Bay'; AZ = 'KalosAzureBay'
out(AZ, P, 'route', 75, 56, 'KalosHarbour', 'islets in clear water, one with a cave')
P = 'Sea Spirit\'s Den'; SD = 'KalosSeaSpiritsDen'
out(SD, P, 'cave', 17, 15, 'KalosCrystal', 'a pool that glows though no light reaches it')
door(AZ, 'den-mouth', SD, 'mouth')
P = 'Coumarine City'; CO = 'KalosCoumarineCityCoast'; CL = 'KalosCoumarineCityCliff'
out(CO, P, 'city', 45, 34, 'KalosHarbour', 'market stalls on the quay under the monorail\'s legs')
out(CL, P, 'city', 45, 36, 'KalosHarbour', 'a tree so great that the gym is inside it')
hotel(CO, P, 'HotelCoumarine'); shared(CO, P, 'HarbourHouse', 'PARLOUR')
center(CL, P); shared(CL, P, 'EastHouse', 'COTTAGE'); shared(CL, P, 'WestHouse', 'HOUSE')
own(CL + '_Gym', P, 'gym', 23, 40, inside('Gymtree'), 'ropes from branch to branch up a hollow tree')
door(CL, 'gym-door', CL + '_Gym')
P = 'Coumarine\'s monorail: Seaside Station and Hillcrest Station'
own('KalosSeasideStation', P, 'hall', 17, 12, inside('Station'), 'a car waiting with its doors open to the sea wind')
own('KalosHillcrestStation', P, 'hall', 17, 12, inside('Station'), 'the bay behind the platform\'s glass')
door(CO, 'seaside-station-door', 'KalosSeasideStation'); door(CL, 'hillcrest-station-door', 'KalosHillcrestStation')
door('KalosSeasideStation', 'monorail', 'KalosHillcrestStation', 'monorail')
P = 'Route 13'; R13 = 'KalosRoute13'
out(R13, P, 'route', 75, 54, 'KalosWorks', 'sand that moves toward you, and turbines in the wind')
gate(R13 + '_CoumarineGate', P, (CL, 'route-13-gate'), (R13, 'coumarine-gate'), True)
gate(L + '_Route13Gate', 'Lumiose City', (R13, 'lumiose-gate'), (MA, 'route-13-gate'), True)
P = 'Kalos Power Plant'; PW = 'KalosPowerPlant'
own(PW + '_Hall', P, 'hall', 17, 12, inside('Powerhouse'), 'warning lamps, and a key card\'s slot')
own(PW + '_Corridor', P, 'hall', 30, 12, inside('Powerhouse'), 'pipes along one long wall')
own(PW + '_Cubicles', P, 'hall', 30, 13, inside('Powerhouse'), 'desks left in a hurry')
own(PW + '_Reactor', P, 'hall', 30, 22, inside('Powerhouse'), 'a ring of lightning round the great core')
door(R13, 'power-plant-door', PW + '_Hall'); door(PW + '_Hall', 'corridor-door', PW + '_Corridor', 'hall-door')
door(PW + '_Corridor', 'cubicles-door', PW + '_Cubicles', 'corridor-door'); door(PW + '_Cubicles', 'reactor-door', PW + '_Reactor', 'cubicles-door')
join(SL, 'up', TM, 26, 16, 4)
join(R12, 'up', AZ, 34, 34, 6)
join(R12, 'right', CO, 18, 14, 4)

# ------------------------------------------------------------------ H, I. the north: Laverre, Dendemille, Anistar
P = 'Route 14'; R14 = 'KalosRoute14'
out(R14, P, 'route', 60, 64, 'KalosWood', 'boards over a swamp, and a lonely playground')
own(R14 + '_ScaryHouse', P, 'house', 13, 10, inside('Haunt'), 'one chair, facing the wrong way')
door(R14, 'scary-house-door', R14 + '_ScaryHouse')
gate(L + '_Route14Gate', 'Lumiose City', (RO, 'route-14-gate'), (R14, 'lumiose-gate'), False)
P = 'Laverre City'; LA = 'KalosLaverreCity'
out(LA, P, 'city', 56, 46, 'KalosWood', 'the thousand-year tree with the gym in its roots')
center(LA, P); shared(LA, P, 'Boutique', 'BOUTIQUE'); shared(LA, P, 'HealingCafe', 'CAFE')
shared(LA, P, 'RibbonHouse', 'COTTAGE', 'ribbons for effort, in every colour'); shared(LA, P, 'EastHouse', 'HOUSE'); shared(LA, P, 'FanClub', 'PARLOUR')
own(LA + '_Gym', P, 'gym', 45, 36, inside('Gymdoll'), 'a dolls\' house of nine rooms, grown to your size')
door(LA, 'gym-door', LA + '_Gym')
for k in 'abcdefgh':
    door(LA + '_Gym', 'pad-%s1' % k, LA + '_Gym', 'pad-%s2' % k)
P = 'Poké Ball Factory'; BA = 'KalosBallFactory'
out(BA, P, 'wild place', 34, 26, 'KalosWorks', 'POKé BALLS as big as houses on the roof')
own(BA + '_Hall', P, 'hall', 45, 30, inside('Powerhouse'), 'belts that carry balls, and you')
own(BA + '_Office', P, 'house', 15, 10, inside('Office'), 'a gold ball under glass')
door(BA, 'factory-door', BA + '_Hall'); door(BA + '_Hall', 'office-door', BA + '_Office')
P = 'Route 15'; R15 = 'KalosRoute15'
out(R15, P, 'route', 75, 50, 'KalosWood', 'red leaves over a road that half fell away')
gate(LA + '_Route15Gate', 'Laverre City', (LA, 'route-15-gate'), (R15, 'laverre-gate'), True)
P = 'Lost Hotel'; LH = 'KalosLostHotel'
own(LH + '_North', P, 'hall', 45, 30, inside('Ruin'), 'a ballroom that punks have painted')
own(LH + '_South', P, 'hall', 45, 30, inside('Kitchen'), 'a kitchen with rubbish that moves')
P = 'Route 16'; R16 = 'KalosRoute16'
out(R16, P, 'route', 56, 46, 'KalosWood', 'a lake under yellow trees with one fishing hut')
shared(R16, P, 'FishingHut', 'COTTAGE', 'rods on every wall')
door(R15, 'ruin-stairs', LH + '_North', 'stairs'); door(R16, 'ruin-stairs', LH + '_South', 'stairs')
gate(L + '_Route16Gate', 'Lumiose City', (JA, 'route-16-gate'), (R16, 'lumiose-gate'), True)
P = 'Dendemille Town'; DE = 'KalosDendemilleTown'
out(DE, P, 'town', 45, 40, 'KalosHills', 'the windmill over a frosted field')
center(DE, P); shared(DE, P, 'MoveHouse', 'HOUSE'); shared(DE, P, 'NorthEastHouse', 'COTTAGE'); shared(DE, P, 'SouthWestHouse', 'STONE_HOUSE')
own(DE + '_Windmill', P, 'house', 13, 11, HOUSE, 'the great wheel turning in the ceiling')
door(DE, 'windmill-door', DE + '_Windmill')
P = 'Frost Cavern'; FC = 'KalosFrostCavern'; SNOW = ['sinnoh', 'Snowpoint']
out(FC, P, 'wild place', 45, 34, SNOW, 'a waterfall that is half ice')
out(FC + '_1F', P, 'cave', 56, 40, 'Cave', 'a camp fire between two sheets of ice')
out(FC + '_1FRoom2', P, 'cave', 20, 16, 'Cave', 'the ice rock, so cold the air stands still')
out(FC + '_2F', P, 'cave', 56, 40, 'Cave', 'slides that cross over a frozen river')
out(FC + '_3F', P, 'cave', 56, 40, 'Cave', 'ABOMASNOW alone on the last floor')
door(FC, 'cave-mouth', FC + '_1F', 'mouth'); door(FC + '_1F', 'stairs-up', FC + '_2F', 'stairs-down')
door(FC + '_1F', 'west-stairs-up', FC + '_2F', 'west-stairs-down')
door(FC + '_2F', 'stairs-up', FC + '_3F', 'stairs-down'); door(FC + '_1F', 'water-way', FC + '_1FRoom2', 'water-way')
P = 'Route 17'; R17 = 'KalosRoute17'
out(R17, P, 'route', 75, 28, SNOW, 'snow so deep that only a MAMOSWINE goes through')
P = 'Anistar City'; AN = 'KalosAnistarCity'
out(AN, P, 'city', 60, 40, 'KalosHills', 'a pink crystal dial turning over the sea')
center(AN, P); shared(AN, P, 'Boutique', 'BOUTIQUE'); shared(AN, P, 'HealingCafe', 'CAFE')
shared(AN, P, 'CenterHouse', 'HOUSE'); shared(AN, P, 'SundialHouse', 'STONE_HOUSE'); shared(AN, P, 'WestHouse', 'COTTAGE')
own(AN + '_Gym', P, 'gym', 15, 12, inside('Gymstars'), 'a plain small room with a door full of night')
own(AN + '_GymStars', P, 'gym', 34, 34, inside('Gymstars'), 'paths of light round a planet')
door(AN, 'gym-door', AN + '_Gym'); door(AN + '_Gym', 'star-door', AN + '_GymStars', 'star-door')
for k in 'abcd':
    door(AN + '_GymStars', 'warp-%s1' % k, AN + '_GymStars', 'warp-%s2' % k)
join(R14, 'up', LA, 26, 24, 4)
join(LA, 'up', BA, 25, 15, 3)
join(R15, 'right', DE, 18, 16, 4)
join(R15, 'down', R16, 54, 44, 3)
join(DE, 'up', FC, 20, 18, 4)
join(DE, 'right', R17, 32, 10, 4)
join(R17, 'right', AN, 12, 16, 4)

# ------------------------------------------------------------------ J. the east: Couriway, Snowbelle, the village
P = 'Route 18'; R18 = 'KalosRoute18'
out(R18, P, 'route', 45, 56, 'KalosHills', 'a gorge with a mine\'s rails hanging over it')
gate(AN + '_Route18Gate', 'Anistar City', (R18, 'anistar-gate'), (AN, 'route-18-gate'), False)
shared(R18, P, 'InverseHouse', 'HOUSE', 'the furniture stands on the ceiling')
P = 'Terminus Cave'; TC = 'KalosTerminusCave'
out(TC + '_1F', P, 'cave', 45, 44, 'KalosCrystal', 'a mine shut in a day, carts still full')
out(TC + '_2FLeft', P, 'cave', 17, 15, 'KalosCrystal', 'a miner\'s lunch box, forgotten')
out(TC + '_2FRight', P, 'cave', 17, 17, 'KalosCrystal', 'two doors to the gorge, one over the other')
out(TC + '_B1F', P, 'cave', 45, 44, 'KalosCrystal', 'plank bridges over a dark drop')
out(TC + '_B2F', P, 'cave', 30, 24, 'KalosCrystal', 'claw marks wider than the way')
out(TC + '_B3F', P, 'cave', 19, 17, 'KalosCrystal', 'a round platform with grass growing where no sun is')
door(R18, 'cave-high-door', TC + '_2FRight', 'high-door'); door(R18, 'cave-low-door', TC + '_2FRight', 'low-door')
door(TC + '_2FRight', 'high-stairs', TC + '_1F', 'high-stairs'); door(TC + '_2FRight', 'low-stairs', TC + '_1F', 'low-stairs')
door(TC + '_1F', 'left-stairs', TC + '_2FLeft', 'stairs'); door(TC + '_1F', 'way-down', TC + '_B1F', 'way-up')
door(TC + '_B1F', 'way-down', TC + '_B2F', 'way-up'); door(TC + '_B2F', 'way-down', TC + '_B3F', 'way-up')
P = 'Couriway Town'; CW = 'KalosCouriwayTown'
out(CW, P, 'town', 48, 42, 'KalosHills', 'waterfalls behind the arches of a railway')
center(CW, P); hotel(CW, P, 'HotelCouriway'); shared(CW, P, 'SouthHouse', 'COTTAGE')
own('KalosCouriwayStation', 'Couriway Station', 'hall', 28, 13, inside('Station'), 'a clock that is the loudest thing here')
door(CW, 'station-door', 'KalosCouriwayStation')
P = 'Route 19'; R19 = 'KalosRoute19'
out(R19, P, 'route', 75, 50, 'KalosWood', 'a rope bridge over a purple swamp')
P = 'Snowbelle City'; SB = 'KalosSnowbelleCity'
out(SB, P, 'city', 60, 44, SNOW, 'a circle of pale stones in the snow before the gym')
center(SB, P); shared(SB, P, 'Boutique', 'BOUTIQUE'); two(SB, P, 'NorthHouse')
shared(SB, P, 'SouthWestHouse', 'COTTAGE'); shared(SB, P, 'NorthWestHouse', 'STONE_HOUSE')
own(SB + '_Gym', P, 'gym', 28, 30, inside('Gymice'), 'floors of ice that turn a quarter when you ask')
door(SB, 'gym-door', SB + '_Gym')
P = 'Route 20'; R20 = 'KalosRoute20'
out(R20, P, 'route', 60, 58, 'KalosForest', 'glades that look alike, one of them full of sun')
P = 'Pokémon Village'; PV = 'KalosPokemonVillage'
out(PV, P, 'wild place', 45, 36, 'KalosWorks', 'huts that no person built')
own(PV + '_Hut', P, 'house', 9, 8, HOUSE, 'a bed of leaves and three round stones')
door(PV, 'hut-door', PV + '_Hut')
P = 'Unknown Dungeon'; UD = 'KalosUnknownDungeon'
out(UD, P, 'cave', 17, 24, 'KalosCrystal', 'someone standing with their back to you')
door(PV, 'cave-mouth', UD, 'mouth')
P = 'Route 21'; R21 = 'KalosRoute21'
out(R21, P, 'route', 60, 40, 'KalosWood', 'the last flowers before the League\'s wall')
shared(R21, P, 'DracoTutorsHouse', 'STONE_HOUSE', 'a dragon\'s tooth over the hearth')
join(R18, 'down', CW, 20, 24, 4)
join(CW, 'left', R19, 32, 8, 4)
join(R19, 'left', SB, 38, 20, 4)
join(SB, 'down', R20, 28, 30, 4)
join(R20, 'left', PV, 44, 10, 4)
join(SB, 'left', R21, 18, 16, 4)

# ------------------------------------------------------------------ K, L. Victory Road, the League, Kiloude
P = 'Victory Road'; VR = 'KalosVictoryRoad'
own(VR + '_Gate', P, 'gate', 17, 14, inside('League'), 'a black hall that lights a lamp for each badge')
door(R22, 'victory-road-gate', VR + '_Gate', 'west'); door(R21, 'victory-road-gate', VR + '_Gate', 'east')
for n, kind, w, h, sheet, memo in (
    ('_Room1', 'cave', 30, 22, 'Cave', 'the stairs go up into the dark'),
    ('_OutsideWest', 'wild place', 22, 32, 'KalosHills', 'a bridge with the whole of Kalos under it'),
    ('_Room2', 'cave', 45, 26, 'Cave', 'stepping stones over black water'),
    ('_OutsideEast', 'wild place', 32, 26, 'KalosHills', 'a broken stage of stone where your rival waits'),
    ('_Room3', 'cave', 30, 28, 'Cave', 'ramps that only go one way'),
    ('_OutsideFarEast', 'wild place', 22, 26, 'KalosHills', 'a waterfall beside the last bridge'),
    ('_Room4', 'cave', 30, 28, 'Cave', 'torches down both sides of a river')):
    out(VR + n, P, kind, w, h, sheet, memo)
door(VR + '_Gate', 'north', VR + '_Room1', 'south-door'); door(VR + '_Room1', 'west-door', VR + '_OutsideWest', 'south-cave')
door(VR + '_OutsideWest', 'north-cave', VR + '_Room2', 'west-door'); door(VR + '_OutsideWest', 'ledge-cave', VR + '_Room2', 'strip-door')
door(VR + '_Room2', 'east-door', VR + '_OutsideEast', 'west-cave'); door(VR + '_OutsideEast', 'north-cave', VR + '_Room3', 'south-door')
door(VR + '_Room3', 'east-door', VR + '_OutsideFarEast', 'west-cave'); door(VR + '_OutsideFarEast', 'north-cave', VR + '_Room4', 'south-door')
P = 'Pokémon League'; LG = 'KalosPokemonLeague'
out(LG, P, 'wild place', 45, 38, 'KalosCastle', 'a cathedral of a castle at the end of a white lawn')
center(LG, P); door(VR + '_Room4', 'north-door', LG, 'road-cave')
own(LG + '_Hall', P, 'hall', 30, 24, inside('League'), 'four doors and four statues round one light')
own(LG + '_BlazingChamber', P, 'hall', 17, 17, inside('League'), 'fire that falls like water')
own(LG + '_FloodChamber', P, 'hall', 17, 17, inside('League'), 'water that parts for you')
own(LG + '_IronworksChamber', P, 'hall', 17, 17, inside('League'), 'swords taller than the walls')
own(LG + '_DragonmarkChamber', P, 'hall', 17, 17, inside('League'), 'two stone dragons that breathe')
own(LG + '_RadiantChamber', P, 'hall', 19, 19, inside('League'), 'light through a rose of glass, and DIANTHA in it')
own(LG + '_HallOfFame', P, 'hall', 15, 12, inside('League'), 'the machine that remembers')
door(LG, 'castle-door', LG + '_Hall'); door(LG + '_Hall', 'champion-door', LG + '_RadiantChamber')
door(LG + '_RadiantChamber', 'north-door', LG + '_HallOfFame')
for d, n in (('north-east-door', '_BlazingChamber'), ('south-east-door', '_FloodChamber'),
             ('north-west-door', '_IronworksChamber'), ('south-west-door', '_DragonmarkChamber')):
    door(LG + '_Hall', d, LG + n)
P = 'Kiloude City'; KI = 'KalosKiloudeCity'
out(KI, P, 'city', 60, 36, 'KalosHills', 'a theatre in a small far town that has nothing else')
center(KI, P); shared(KI, P, 'CenterHouse', 'HOUSE'); shared(KI, P, 'NorthWestHouse', 'COTTAGE')
shared(KI, P, 'SouthEastHouse', 'STONE_HOUSE'); shared(KI, P, 'SouthHouse', 'PARLOUR')
own(KI + '_Station', P, 'hall', 17, 12, inside('Station'), 'one platform and the end of the line')
door(KI, 'station-door', KI + '_Station'); door(ST, 'train', KI + '_Station', 'train')
P = 'Battle Maison'; BM = 'KalosBattleMaison'
own(BM, P, 'hall', 30, 20, inside('Maison'), 'five counters under a gold ceiling')
own(BM + '_Stage', P, 'hall', 17, 13, inside('Maison'), 'a stage with the curtain up')
door(KI, 'battle-maison-door', BM); door(BM, 'stage-door', BM + '_Stage')
P = 'Friend Safari'; FS = 'KalosFriendSafari'
own(FS + '_Hut', P, 'hall', 23, 13, HOUSE, 'eighteen small doors, each in its type\'s colour')
door(KI, 'friend-safari-door', FS + '_Hut')
for t in 'Normal Fire Water Grass Electric Ice Fighting Poison Ground Flying Psychic Bug Rock Ghost Dragon Dark Steel Fairy'.split():
    door(FS + '_Hut', t.lower() + '-door', room(FS + '_' + t, P, 'SAFARI_MEADOW'), 'way-out')

# the two southern gates of Lumiose, here because both their sides exist now
gate(L + '_Route4Gate', 'Lumiose City', (R4, 'lumiose-gate'), (SE, 'route-4-gate'), False)
gate(L + '_Route5Gate', 'Lumiose City', (R5, 'lumiose-gate'), (SW, 'route-5-gate'), False)

BATCHES = [
    ('1a', ['Vaniville Town', 'Route 1', 'Aquacorde Town', 'Route 2']),
    ('1b', ['Santalune Forest', 'Route 3', 'Santalune City']),
    ('2', ['Route 22', 'Chamber of Emptiness', 'Route 4', 'Route 5']),
    ('3', ['Lumiose City', 'Prism Tower', 'Lumiose Museum', 'Lumiose Station', 'Hotel Richissime', 'Lysandre Café and Lysandre Labs']),
    ('4', ['Camphrier Town', 'Shabboneau Castle', 'Route 7', 'The Day Care', 'The berry field', 'Battle Chateau', 'Route 6', 'Parfum Palace']),
    ('5', ['Connecting Cave', 'Route 8', 'Ambrette Town', 'Ambrette Aquarium', 'Fossil Lab', 'Route 9', 'Glittering Cave', 'Cyllage City']),
    ('6', ['Route 10', 'Geosenge Town', 'Route 11', 'Reflection Cave', 'Shalour City', 'Tower of Mastery']),
    ('7', ['Route 12', 'Baa de Mer Ranch', 'Azure Bay', 'Sea Spirit\'s Den', 'Coumarine City',
           'Coumarine\'s monorail: Seaside Station and Hillcrest Station', 'Route 13', 'Kalos Power Plant']),
    ('8', ['Route 14', 'Laverre City', 'Poké Ball Factory', 'Route 15', 'Lost Hotel', 'Route 16']),
    ('9', ['Dendemille Town', 'Frost Cavern', 'Route 17', 'Anistar City', 'Team Flare Secret HQ']),
    ('10', ['Route 18', 'Terminus Cave', 'Couriway Town', 'Couriway Station', 'Route 19', 'Snowbelle City', 'Route 20', 'Pokémon Village', 'Unknown Dungeon']),
    ('11', ['Route 21', 'Victory Road', 'Pokémon League', 'Kiloude City', 'Battle Maison', 'Friend Safari']),
]
# places of the notes that are a part of another map, so nobody looks for a map of their own
WITHIN = {'Anistar sundial': 'KalosAnistarCity', 'Small places that change a POKéMON': 'KalosFrostCavern_1FRoom2'}


def road(name):
    """what the way is made of where it leaves this map: one road for the whole region, in the ground each set has"""
    s = MAPS[name]['sheet']
    s = s[1] if isinstance(s, list) else ''
    return 'forest path' if s == 'KalosForest' else 'cream slabs' if s in ('KalosLumiose', 'KalosLandmarks') else 'pale gravel' if s.startswith('Kalos') and s != 'KalosCrystal' else None


def build():
    errors = []
    for name, m in MAPS.items():
        m['id'] = 'MAP_' + words(name)
        m['layout'] = 'LAYOUT_KALOS_ROOM_' + m['shared'] if m['shared'] else 'LAYOUT_' + words(name)
        m['joins'], m['doors'] = [], []
    for a, side, b, lo, to, width in JOINS:
        A, B = MAPS[a], MAPS[b]
        A['joins'].append(dict(side=side, map=B['id'], offset=lo - to, **{'from': lo, 'to': lo + width - 1}, road=road(a)))
        B['joins'].append(dict(side=BACK[side], map=A['id'], offset=to - lo, **{'from': to, 'to': to + width - 1}, road=road(b)))
        for m, first in ((A, lo), (B, to)):
            edge = m['size'][0 if side in ('up', 'down') else 1]
            if first < 1 or first + width > edge - 1:
                errors.append('%s: the opening %d-%d is not inside its edge of %d' % (m['name'], first, first + width - 1, edge))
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


def places_of_the_notes():
    """every heading of the notes that is a place"""
    found, on = [], False
    with open(NOTES, encoding='utf8') as f:
        for line in f:
            if line.startswith('## '):
                on = bool(re.match(r'## (3|4|4b|4c)\. ', line))
            elif on and line.startswith('### ') and 'Not in the games' not in line:
                found.append(re.sub(r' \([^)]*\)$', '', line[4:].strip()))
    return found


def check():
    errors = groups()
    by = {m['id']: m for m in MAPS.values()}
    if len(by) != len(MAPS):
        errors.append('two maps with one id')
    sizes = {}
    for m in MAPS.values():
        now = (tuple(m['size']), m['kind'], sorted(d['door'] for d in m['doors']))
        first = sizes.setdefault(m['layout'], (m['name'], now))
        if first[1] != now:
            errors.append('%s and %s share a layout, and differ in size, kind or doors' % (first[0], m['name']))
        if not os.path.exists(os.path.join(KIT, words(m['sheet'][1]).lower() + '.json')) and m['sheet'][1].startswith('Kalos'):
            errors.append('%s: the sheet %s is not drawn' % (m['name'], m['sheet'][1]))
    seen, q = set(), ['MAP_' + words(START)]
    while q:
        i = q.pop()
        if i not in seen:
            seen.add(i)
            q += [x['map'] for x in by[i]['joins'] + by[i]['doors']]
    errors += ['no way leads to ' + m['name'] for i, m in by.items() if i not in seen]
    have, listed = {m['place'] for m in MAPS.values()}, [p for _, ps in BATCHES for p in ps]
    errors += ['the notes have the place "%s", the atlas has no map of it' % p for p in places_of_the_notes() if p not in have and p not in WITHIN]
    errors += ['"%s" is in no batch' % p for p in sorted(have) if p not in listed]
    errors += ['the batches have "%s", and no map has' % p for p in listed if p not in have]
    return errors


def main():
    errors = build()
    errors = errors or check()
    if errors:
        print('\n'.join(errors), '\n%d errors, nothing written' % len(errors))
        return 1
    batches = [dict(id=b, places=ps, maps=[m['name'] for p in ps for m in MAPS.values() if m['place'] == p]) for b, ps in BATCHES]
    rows = [{k: m[k] for k in ('name', 'place', 'kind', 'size', 'sheet', 'memorable', 'id', 'layout', 'joins', 'doors')} for m in MAPS.values()]
    with open(os.path.join(HERE, 'atlas.json'), 'w', encoding='utf8', newline='\n') as f:
        head = {'region': 'KALOS', 'start': 'MAP_' + words(START), 'within': WITHIN, 'batches': batches}
        f.write('{\n' + ''.join(' %s: %s,\n' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in head.items()))
        f.write(' "maps": [\n' + ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in rows) + '\n ]\n}\n')
    by, layouts = {m['id']: m for m in MAPS.values()}, {m['layout']: m['size'][0] * m['size'][1] for m in MAPS.values()}
    text = ['# The atlas of Kalos', '', 'Made by `atlas_make.py`; do not edit. %d maps on %d layouts, %d joins, %d doors, about %d screens of ground.' % (
        len(MAPS), len(layouts), len(JOINS), len(DOORS), sum(layouts.values()) // 150), '',
        'Sizes are in tiles. A join reads: side, neighbour, the opening on this map, and the offset of the neighbour. The lift in a tall building is a',
        'script\'s work; its floors are also linked by stairs. Pads in one map (LAVERRE\'s gym, LYSANDRE LABS) are doors that lead to the same map.', '',
        'The one thing of a map is made of the Kalos set, not of Hoenn\'s lawn, and fills a third of a screen: 14 tiles of flowers and more, leaning on water, a',
        'wall or trees. It is what a player tells a friend about the place. Up to 6 columns or rows along any side may be solid trees, rock or water: the size',
        'is the outside, not the amount to fill. What lies in a room that several places share says nothing of who lives there.', '',
        '## The sheets of the rooms', '', 'In a plan: `["hoenn", "KalosCafe", "Building"]`.', ''] + ['- `%s`: %s' % kv for kv in ROOM_SHEETS.items()]
    for b in batches:
        text += ['', '## Batch ' + b['id']]
        for p in b['places']:
            text += ['', '### ' + p]
            for m in (m for m in MAPS.values() if m['place'] == p):
                sheet = m['sheet'][1]
                text.append('- **%s** %s %dx%d, %s%s: %s' % (m['name'], m['kind'], *m['size'], sheet, ', shares `%s`' % m['layout'] if m['shared'] else '', m['memorable']))
                text += ['  - %s: %s, %d-%d%s, offset %d' % (j['side'], by[j['map']]['name'], j['from'], j['to'], ' in ' + j['road'] if j['road'] else '', j['offset']) for j in m['joins']]
                if m['doors']:
                    text.append('  - doors: ' + '; '.join('`%s` to %s `%s`' % (d['door'], by[d['map']]['name'], d['to']) for d in m['doors']))
    text += ['', '## Places inside another map', ''] + ['- %s: a part of %s' % kv for kv in WITHIN.items()]
    with open(os.path.join(HERE, 'ATLAS.md'), 'w', encoding='utf8', newline='\n') as f:
        f.write('\n'.join(text) + '\n')
    print(text[2])
    for b in batches:
        print('batch %s: %d maps' % (b['id'], len(b['maps'])))
    return 0


if __name__ == '__main__':
    sys.exit(main())
