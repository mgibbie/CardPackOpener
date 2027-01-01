"""The swamp in the SE corner of the south: dark water, mud, planks laid over both, trees that gave up."""
from build import Layer
from hisui import around, land as colours, tile
from hisui_heath import E, N, S, W
from paldea import KIT_COLOURS, SAND_COLOURS
from paldea_kit import KIT

# olive turf, mud of brown and violet, water like cold tea
SWAMP = colours('c8cc7c a4b060 7c8c48 566840', 'b0c060 748c44 44603c 263c34', 'e8d8c0 ccb89c a4907c 7c685c 5c4c48 403438',
                'd8c09c bc9c78 947458 685044 a08060 84684c 685040 443438 c8b06c a88c50 7c6840 584830 dcd4cc b0a8a0 807874', 'd0c4cc 907888 745c70 503c50 a48c98 8c7484',
                stone='f4ecdc dcd0bc b8a898 8c7c74 685c58', flowers='ffffff f0d860 c48cd0', moss='98a854 647440', hole='1c1820', line='3c303c',
                sand=SAND_COLOURS, bark='b0a090 7c6c64 54464a 2c2430', kit=KIT_COLOURS)



def boards(x, y, near):
    """planks from W to E between two thin beams; the near side stands on posts in the water"""
    if not near & S and y > 11:
        return 'K' if y == 12 or x % 8 in (2, 3) else ' '
    if not near & N and y < 2:
        return 'Kt'[y]
    if not near & W and x < 2:
        return 'KT'[x]
    if not near & E and x > 13:
        return 'TK'[x - 14]
    return 'T' if y % 4 == 3 or (y // 4, x) in ((1, 11), (3, 4)) else 't'


def put_boards(s, c='k'):
    """the plank walk as a letter; it runs flush onto the land at its ends"""
    s.letters[c] = {'name': 'plank walk', **around(lambda near: s.cell([Layer(tile(near, boards, KIT), 'kit')], 0, 0, s.grounds['water'])), 'joins': '.m,d'}
    s.grounds['boards'] = s.meta[s.letters[c]['blob'][4] - 512][:4]
