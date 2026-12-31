"""GalarRondelands: the hall of the ROSE OF THE RONDELANDS, WYNDON's great hotel: ivory paper, rosy marble, a mountain of roses at the end of a
rose carpet. Its desk, stairs and seats are those of inns.py in pink."""
import inns_things as t
from galar_inside import dark, hall, rug
from goods import CLOTH, also
from inns import furnish

ROSE = 'K 54303c * ffffff i fcf4e4 v e4d4c8 y f8e09c Y d0a050 r ec7890 R b83c5c g 7cb870 G 48845c p f4b8c0 q d88898'
IVORY = 'K 54404c a fcf4e4 b f8e4e0 c e4d0c4 p f0b8bc w fffcf4 y f0d48c Y c89c5c l f8ece4 s f0dcd4 j dcc0bc h bc9ca4 n c8b8b0'
BUD = [' pp  ', 'pppp ', 'ppppY', ' ppY ', '  Y  ']


def paper(part):
    """ivory paper strewn with rosebuds, a gilded rail, white panels"""
    def colour(x, y):
        if part == 'top' and y < 5:
            return 'K' if y < 2 else 'w' if y == 2 else 'y' if y == 3 else 'c'
        if part == 'low':
            return 'K' if y in (0, 15) else 'y' if y in (1, 2) else 'c' if y in (3, 14) or x in (2, 13) and 5 < y < 13 or y in (6, 12) and 1 < x < 14 else 'w'
        for ox, oy in ((1, 6), (9, 10 if part == 'top' else 0)):
            if 0 <= x - ox < 5 and 0 <= y - oy < 5 and BUD[y - oy][x - ox] != ' ':
                return BUD[y - oy][x - ox]
        return 'b' if x % 8 == 7 else 'a'
    return colour


def marble(x, y):
    """pale slabs laid cornerwise"""
    u, v = (x + y) % 16, (x - y) % 16
    return 'j' if u == 0 or v == 0 else 'l' if u == 1 or v == 15 else 's'


def make(general):
    del general
    s = hall('Rondelands', {'cloth': also(CLOTH, w='g', V='k'), 'rose': ROSE, 'ivory': IVORY})
    s.wall('rose', 'R', 'ivory paper with roses over white panels', 'ivory', paper('top'), paper('mid'), paper('low'))
    s.floor('rose', 'm', 'rosy marble', 'ivory', marble, dark('ls sj jh'), 'p')
    s.rug('p', 'rose carpet', 'rose', rug('K', 'y', 'R', 'r'))
    furnish(s, 'rose', t.PINK, 'rose carpet', 'rose')
    both = ['rose', 'rose carpet']
    s.put('low table', t.low_table(s), both)
    s.put('fern', t.fern(s), ['rose'], over=1)
    s.put('painted rose', t.rose_panel(s), ['rose'], wall=3)
    s.put('rose in the carpet', t.rose_carpet(s), ['rose carpet'], solid=[[0] * 4] * 4)
    s.put('mountain of roses', t.rose_table(s), ['rose carpet', 'rose'], over=1)
    s.put('vase of roses', t.rose_vase(s), both, over=1)
    s.put('white pillar', t.rose_pillar(s), ['rose'], rows=['mid', 'low', 'floor', 'open'])
    s.mat('rose', 'K', 'y', 'R', 'r', 'rose', (2, 3))
    return s, ('The hall of WYNDON\'s great hotel; walls are three rows. R ivory paper with roses, m rosy marble, p rose carpet (4x4 or more). Furniture is named "sofa, rose", on the carpet "sofa, rose on rose carpet". '
               'The clerk stands in the first row of the front desk.')
