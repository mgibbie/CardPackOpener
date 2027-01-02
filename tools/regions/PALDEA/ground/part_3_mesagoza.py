"""The atlas of PALDEA, third part: MESAGOZA, the capital: the lower city inside its moat and the white stair above it. The grid is part_1_south's."""
from atlas_kit import *

M = 'MESAGOZA'
LANDS = [M]

out('Mesagoza', M, 'village', 80, 50, 'Mesagoza', 'a fountain on a white square between blue and orange roofs, and a bridge of white stone out of every gate', at=(-30, -246),
    shape='a half-round city in a moat: one avenue from the south bridge to the stair, one street from the west bridge to the east one, a place with a star in the SE', places=['Mesagoza'])
out('MesagozaStair', M, 'village', 50, 50, 'Mesagoza', 'the longest stair in the land, white, between banners and orange trees', at=(-15, -296),
    shape='five terraces of dressed stone, the stair up their middle, gardens to both sides', places=['Mesagoza'])
take('mesagoza', 'Mesagoza')
grid('Mesagoza', 'up', 'MesagozaStair', 7, 6, STONE)

wait('area-two', 'Mesagoza', 'South Province, Area Two', 'treasure', 'left', 24, 3, WHITE, 'the west bridge; a guard of the Academy until the Treasure Hunt')
neck('treasure', 'Mesagoza', 'area-two', 'a guard of the Academy at the west gate', more='west', width=3)
wait('area-three', 'Mesagoza', 'South Province, Area Three', 'giacomo', 'right', 24, 3, WHITE, 'the east bridge; SEGIN\'s loudspeaker carts, chained across it')
neck('giacomo', 'Mesagoza', 'area-three', 'loudspeaker carts chained across the middle of the bridge', more='east', width=3)
wait('academy', 'MesagozaStair', 'The Academy', None, 'up', 21, 8, STONE, 'the head of the stair, before the Academy')

later('MesagozaStair', 'POKeMON League', 'dondozo', 'through the tunnel')

common('FOOD_SHOP', 13, 10, 'shop', 'InShop', 'a counter under hams and strings of onions, and bread in baskets')
common('GOODS_SHOP', 13, 10, 'shop', 'InShop', 'boxes to the ceiling, and in the window the thing everybody wants')
common('BOUTIQUE', 13, 10, 'shop', 'InShop', 'a mirror as tall as the wall, and rows of coats')
common('FLAT', 11, 9, 'house', 'InHomes', 'a narrow room with a balcony over the street')
for r, l in (('Bakery', 'FOOD_SHOP'), ('Deli', 'FOOD_SHOP'), ('DelibirdPresents', 'GOODS_SHOP'), ('ChanseySupply', 'GOODS_SHOP'), ('Boutique', 'BOUTIQUE'), ('HairSalon', 'BOUTIQUE'), ('WestFlat', 'FLAT'), ('EastFlat', 'FLAT')):
    shared('Mesagoza', M, r, l)
own('Mesagoza', M, 'SandwichBar', 'shop', 13, 10, 'InShop', 'a sandwich as long as the counter, and a cook who talks of herbs')

own('Mesagoza', M, 'Court', 'roof', 24, 20, 'Mesagoza', 'a court for battles under the open sky, ringed by white balustrades and orange trees', places=['Mesagoza battle court'], da='court-door')
MAPS[full('Mesagoza_Court')]['shape'] = 'a square with a balustrade in it, one gate in the S'
neck('league', 'Mesagoza', 'court-door', 'the door of the court\'s arcade, roped off until there is a new Champion', width=1)

batch('M1', 'the lower city', 'Mesagoza', 'Mesagoza_Court')
batch('M4', 'the long stair', 'MesagozaStair')
batch('M2', 'the shops of the capital', *['Mesagoza_' + r for r in ('Bakery', 'DelibirdPresents', 'Boutique', 'WestFlat', 'SandwichBar')])
batch('M3', 'the same shops behind other doors', *['Mesagoza_' + r for r in ('Deli', 'ChanseySupply', 'HairSalon', 'EastFlat')])

OVER = {}
QUIET = {'Mesagoza_Court': 'the capital', 'Mesagoza': 'the capital', 'MesagozaStair': 'the capital'}
HOLDS = {
    'Mesagoza': ['a moat on three sides, a quay of white stone inside it; the south bridge, the west bridge, the east bridge', 'the avenue, six wide, from the south bridge over the fountain square to the foot of the stair', 'the long street from bridge to bridge',
                 'two CENTERs, one in the west quarter, one in the east', 'SE: the arcade that leads to the battle court, a star in the paving before it', 'market stalls in the SW, a park with a pond in the W', 'nine doors of shops and flats under awnings and balconies', 'TM128, TM019, NUGGET'],
    'MesagozaStair': ['the stair, eight wide, in five flights, with a landing before each; two recruits and the girl stand on the third', 'a garden on each terrace, W and E, with benches, hedges, orange trees', 'NW: the mouth of the tunnel to the LEAGUE, in the wall', 'TM010, TM072, SOOTHE BELL, RARE CANDY'],
    'Mesagoza_Court': ['the battle court, 10 x 6, a balustrade round it, seats and banners; one way in and out, in the S'],
    'Mesagoza_Bakery': ['a counter, loaves in baskets, hams, onions; shared by all food shops of the land'], 'Mesagoza_Deli': ['the same room'],
    'Mesagoza_DelibirdPresents': ['a counter, shelves of boxes, a case with glass; shared by all shops of goods'], 'Mesagoza_ChanseySupply': ['the same room'],
    'Mesagoza_Boutique': ['rails with coats, a tall mirror, a chair before it; shared by clothes shops and hair shops'], 'Mesagoza_HairSalon': ['the same room'],
    'Mesagoza_WestFlat': ['one room of a town house; shared'], 'Mesagoza_EastFlat': ['the same room'],
    'Mesagoza_SandwichBar': ['a long counter, a board with the meals, round tables'],
}
SPOTS = {
    'Mesagoza': ['west-center', 'east-center', 'fountain'],
    'Mesagoza_Court': ['nemona', 'court'],
    'MesagozaStair': ['recruits', 'penny'],
    'Mesagoza_SandwichBar': ['cook'],
}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
