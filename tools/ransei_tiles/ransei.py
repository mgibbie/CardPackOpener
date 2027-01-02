"""RANSEI's common ground: one theme of colours for each of its seventeen kingdoms on the drawings of tools/hisui_tiles and tools/paldea_tiles, and the
grounds that only RANSEI has: rice that stands in water, rows of crops one walks through, raked gravel.

    s = ransei.kingdom('Aurora', ransei.AURORA, (plants.fir, 'pines'), general, {'castle': castles.WHITE, 'house': castles.SLATE})

A set has ten palettes: leaf rock way sea kit sand, then four of its own. The castles stand in ransei_castle.py."""
import hisui
import paldea
import paldea_city
import paldea_kit
import paldea_kita as kita
from build import Layer
from canvas import Canvas
from hisui import LEAF, SAND, WAY, around, bank, general_water, ground, land as colours, tile

KIT = '302c3c c89c6c 986c4c 5c4038 fffcf4 e4e0dc b4b0b8 787888 5c8cd4 34508c d84038 f4c850 fff4b0 8c2438 5c9c54'      # things people made: wood, white, blue, red, gold, green
SHINGLE = 'ffffff d4f4f8 c0b49c 4c4044 d0a880 a07854 70503c f8b8a0 90a868 58784c fcf4d8 f0e0b8 dcc494 bc9c74 a49c98'

# 1 AURORA: a bright morning on rice and pale yellow earth
AURORA = colours('e4f08c c4dc64 98b84c 64903c', 'c8e870 78bc50 3c8454 1c5048', 'f4ecd0 dccca4 bcaa80 948464 6c6050 4c443c', 'f8e4ac e8cc88 c8a464 9c7c50 a87c50 84603c 644830 483430 f8ec98 e8d06c c49c48 946c38 f0e8d8 ccc0b0 948c84',
                 'e4fcfc 74c8f0 54a8e8 3474bc a4e8f4 80d0f0', stone='fffcf0 ece8dc ccc8c4 989aa4 646878', flowers='ffffff f8dc50 f07868', moss='a4c058 6c8c40', hole='201c2c', line='3c3440', sand=SHINGLE,
                 bark='d8b080 a07850 6c4c38 3c2c30', kit=KIT)

AURORA_RAVINE = {**AURORA, **colours('d0e488 a8c864 7ca450 4c7c40', 'b8e070 6cac50 347850 1c4848', 'f4ead4 d8c4a8 b49c84 8c7868 645854 44403c', 'f0dcac dcc088 b8965c 8c7048 9c7850 785c40 5c4434 403030 ece094 d4c070 ac8c50 845f3c e8e0d4 c0b4a8 8c847c',
                 'e8fcf8 80d8dc 50b4c8 308ca8 a8ecec 88dce0', stone='fcfaf0 e4e0d4 c0bcb4 908c90 5c5c68', flowers='ffffff f8dc50 e84848', moss='98b858 5c8440', hole='1c1c28', line='34343c', sand=SHINGLE, bark='d8b080 a07850 6c4c38 3c2c30', kit=KIT)}
LAVA = '301820 fff8b0 fcd850 f8a030 f06820 d03c20 982820 601c20 48282c 342028 785048 5c3c3c 9c6c58 fcfcf0 241418'.split()


class Ransei(hisui.Hisui):
    """A set of RANSEI: see hisui.Hisui"""


def paddy(x, y, near):
    """rice in rows that stands in the water between low banks of turf"""
    k = bank(x, y, near)
    if k is not None:
        return k
    row = ('.l..L.l..l.L..l.', 'L.lL.lL.L.lL.lL.', '.LdL.dLLd.LdL.dL', '.dDd.Dd.D.dDd.Dd')[y % 8] if y % 8 < 4 else '................'
    i = row[(x + (3 if y > 7 else 0)) % 16]
    return None if i == '.' else i


def rice(s, c='R', ripe=False):
    """`R`: a paddy. Nobody walks in it; the dykes between are the way"""
    water, _ = general_water(s, 414, 0)
    look = paddy if not ripe else lambda x, y, n: {'l': 'y', 'L': 'l'}.get(paddy(x, y, n), paddy(x, y, n))
    s.letters[c] = {'name': 'rice in water', 'solid': True, 'level': 0, **around(lambda near: s.cell([Layer(tile(near, look, LEAF), 'leaf')], 0, 0, water, False, 0))}
    return s


def crops(s, c='q', kind=0):
    """`q`: rows of green on ploughed earth, as high as the knee; what lives in tall grass lives here too"""
    ground(s, c, 'field', 'rows of crops', behaviour=2)
    p = Canvas(16, 16, LEAF)
    rows = (['  l  ', ' lLl ', 'LLdLL', 'dLdLd', ' dDd '], [' l l ', 'lLlLl', ' LdL ', ' dDd ', '  D  '])[kind]
    for x, y in ((1, 1), (9, 1), (1, 9), (9, 9)):
        p.art(x + (y > 5) * 0, y, rows).h_line(x, x + 4, y + 5, 'D')
    soil = s.letters[c]['blob'][4]
    s.letters[c]['blob'][4] = s.ground_tile([Layer(p, 'leaf')], 2, 'field')
    s.letters[c].pop('rare', None)
    return soil


def kingdom(name, theme, tree, general, banks=None, water=True, rocks=True, holds=False):
    s = Ransei('gTileset_Ransei' + name, theme, banks or {}, general)
    paldea.land(s, tree, water=water, rocks=rocks, holds=holds)
    return s


def plank_bridge(s, wide=5, long=6, name='plank bridge', bank='straw', wet='water', draw=None):
    """planks over water from N to S, first and last row on the banks; its rails are solid"""
    import hisui_timber
    cells = {(x, y): 3 for x in range(1, wide - 1) for y in range(long)}
    s.fitted(name, [Layer((draw or hisui_timber.bridge)(wide, long), bank)], lambda x, y: None if y in (0, long - 1) else wet, walk=cells, high=cells, on=0)


def steps_over(s, wet='water', name='stepping stones', n=3):
    """flat stones in a stream, n wide from W to E and two deep: one walks over dry"""
    from hisui import ROCK
    c = Canvas(n * 16, 32, ROCK)
    for i in range(n):
        for k in (0, 1):
            cx, cy = i * 16 + 7.5 + k, k * 16 + 7.5
            for y in range(k * 16, k * 16 + 16):
                for x in range(i * 16, i * 16 + 16):
                    d = ((x - cx) / 7.4) ** 2 + ((y - cy) / 6.2) ** 2
                    if d <= 1:
                        c.dot(x, y, 'K' if d > .78 else 'd' if y - cy > 3.4 else '*' if d < .5 and y - cy < -1.5 and x - cx < 1 else 's' if y - cy < 1.5 else 't')
    cells = {(x, y): 3 for x in range(n) for y in (0, 1)}
    s.fitted(name, [Layer(c, 'rock')], lambda x, y: wet, walk=cells, high=cells, on=0)
