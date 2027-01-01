"""PALDEA's common ground: the colours of its lands on the drawings of tools/hisui_tiles/hisui.py (lawn, earth, sand, cliffs, stairs, ledges, water), and what is
its own: cobbles, paving, tall grass with ears, low white walls.

    s = paldea.Paldea('gTileset_PaldeaSomething', paldea.HOME, {'house': houses.CREAM}, general)      # the common palettes come first
    paldea.land(s)                                                    # . , f d C S p and the ledges

A theme only changes colours. The ten palettes of a set: leaf rock way sea kit sand, then four of its own."""
import hisui
from build import Layer
from canvas import Canvas
from hisui import LEAF, Hisui, but, land as colours

# things people made: 1 outline; 2-4 wood; 5-8 white to grey; 9-10 blue; 11 red, 14 dark red; 12 yellow; 13 lamp light; 15 green
KIT_COLOURS = '342c34 c8986c 986848 5c3c34 fffcf4 e4e0dc b4b0b4 7c7880 5c94d4 345c9c e05444 f4c850 fff4b0 a42c34 5c9c54'
SAND_COLOURS = 'ffffff d0f4f0 d8b888 54403c d0a880 a07854 70503c f8b8a0 90a868 58784c fff4d4 f8e4b4 e4c890 c8a470 a8988c'
BARK = 'd4b48c 9c7850 745038 3c2c2c'
EARTH = 'f4dca8 e0c088 c09864 947048'
# the coast and the south: a warm lawn, pale limestone with a touch of honey, a clear blue sea
HOME = colours('d4e884 b0d464 88b44c 5c8c40', 'c4e46c 84bc48 4c8c3c 2c5c34', 'fcf4dc ecdcb8 d4bc90 b0946c 84684c 5c4838',
               EARTH + ' a87c54 84603f 644830 483430 f4e090 e0c468 bc9848 906c38 e8e0d0 c4b8a4 948878', 'd0f4fc 70bce8 58a4e0 3c7cbc a0e0f0 80ccec',
               stone='fff8e8 f0e4cc d8c4a4 b49c7c 84705c', flowers='ffffff f8dc58 f08098', moss='a8bc5c 74883c', hole='241c28', line='443434',
               sand=SAND_COLOURS, bark=BARK, kit=KIT_COLOURS)
LANDS = {'home': HOME}

# ---- its own grounds, in the form of hisui.GROUNDS ---------------------------------------------------------------------------------------

COBBLES = ['tsss*tt**sstts*s', 't***ssu*sssuss*s', 'u*ssstusssttussu', 'tusttu*tttu*tutt', 's*uut**stu**sts*', '*sst*ssssu*sssu*', 'ssst*sssttssstus', 'sttuustttutstu*s',
           'uu**tuuu*stuu*ss', 't*ssst**ssst*sst', 'u*sssu*ssssu*stt', 'tssttt*sssttusuu', 'utuu*utsttuutu**', '**st*ssuuu**st*s', 'ssst*sst**sssusst'[:16].ljust(16, 't'), 'sttustttusstttst']
# broad flags of a square, laid in a bond of two sizes
PAVING = ['*******t*******t', '*ssssssts ssssst'.replace(' ', 's'), '*ssssssts'.ljust(15, 's') + 't', '*ssssssts'.ljust(15, 's') + 't', '*ssssssts'.ljust(15, 's') + 't', '*ssssssts'.ljust(15, 's') + 't',
          'sssssssts'.ljust(15, 's') + 't', 'tttttttttttttttt', '***t************', 'ssst*sssssssssss', 'ssst*sssssssssss', 'ssst*sssssssssss', 'ssst*sssssssssss', 'ssst*sssssssssss', 'ssstssssssssssss', 'tttttttttttttttt']
hisui.GROUNDS.update({
    'cobbles': ('cobbled lane', 'rock', 's', ((0, 0, COBBLES),), 'vu', 'u', 'ut', 0, ()),
    'paving': ('paved square', 'rock', 's', ((0, 0, PAVING),), 'vu', 'u', 'ut', 0, ()),
})


# ---- tall grass: upright tufts with pale ears ---------------------------------------------------------------------------------------------

def ears(kind=0):
    """tufts that part to both sides like a fan, four to a tile as bricks, and here and there an ear of wild oats"""
    c = Canvas(16, 16, LEAF)
    for y in range(16):
        for x in range(16):
            c.dot(x, y, 'd')
    fan = ['   ll   ', ' l Ll l ', ' Ll ll L', 'dLLdLLLd', ' dLLdLd ', '  DdLD  ', '   DD   ']
    for n, (x, y) in enumerate(((0, 1), (8, 5), (0, 9), (8, -3), (8, 13))):
        for dx in (0, 16, -16):
            c.art(x + dx, y, fan, flip=(n + kind) % 2 == 1)
    if kind:
        c.art(2, 0, ['yy ', ' yy', ' y*'])
    return c


class Paldea(Hisui):
    """A set of PALDEA: see hisui.Hisui. Its common palettes come first, always in the same places"""


def land(s, trees=None, water=True, rocks=True, holds=False):
    """`.` lawn, `,` tall grass, `f` flowers, `d` earth, `p` fresh water, `C` cliffs with turf on top, `S` stairs, ledges `v < >`; `trees`: the picture for `T`"""
    hisui.country(s, trees=False, rocks=False, water=water)
    hisui.grass(s, look=ears)
    if rocks:
        hisui.cliff(s, 'C', against='d' + ('p' if water else ''), holds='X' if holds else '')
        hisui.stairs(s)
        hisui.ledges(s)
    if trees:
        import hisui_plants
        hisui_plants.trees(s, trees[0], name=trees[1])
    return s
