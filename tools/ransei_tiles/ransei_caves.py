"""The caves of RANSEI: one skeleton (floor, roof, shelf, walls, still water, light), the kingdom's stone and light in it, and the things a set names."""
import hisui_plants as plants
import hisui_under as under
import paldea_zero as zero
from build import Layer
from hisui import COAST, KIT_COLOURS
from ransei import KIT

SEA = 'ffffff e0f8fc 80c4dc 4c98c0 3c80b0 64acd0 28507c 3c80b0 34709c 2c6090 98dcec 98dcec 4c98c0 3c80b0 8c9cb4'.split()


def crystal_bank(light, plain, deep, dark, line='28244c'):
    """the bank `zero` with its crystals in one colour"""
    c = list(zero.ZERO_COLOURS)
    c[0], c[5], c[6], c[7] = line, light, plain, deep
    c[11], c[12], c[13], c[14] = light, plain, deep, dark
    return c


def cave(name, floor, stone, glow='fff0c0', sea=SEA, banks=None, general=None, line='2a2028', hole='161018', water=True, light=((5, 4),), light_name='light on the floor', mouths=True, moss='8c9458 646c44', before=None, full=.6):
    rock = under.rock(floor, stone, moss, line_=line, hole=hole)
    s = under.cave('Ransei' + name, {'rock': rock, 'sea': sea, 'kit': KIT.split() if isinstance(KIT, str) else KIT, 'lit': under.lit(floor, glow, full, full / 2)}, banks(rock) if callable(banks) else banks or {}, general)
    s.shown = '.m'
    under.floors(s)
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    if before:
        before(s)
    if water:
        under.water(s)
    under.ovals(s, light_name, light)
    under.way_out(s)
    if mouths:
        under.mouths(s)
    plants.boulders(s, (0, 1, 2))
    return s


def plate():
    """a round plate that sends one who steps on it elsewhere, 1 x 1: a ring of light in the floor"""
    from canvas import Canvas
    from hisui_inside import ellipse
    from paldea_zero import ZERO
    c = Canvas(16, 16, ZERO)
    for r, k in ((7.4, 1), (6.4, 6), (4.6, 8), (3, 7), (1.4, 9)):
        for y in range(16):
            for x in range(16):
                if ((x - 7.5) / r) ** 2 + ((y - 7.5) / (r * .86)) ** 2 <= 1:
                    c.px[y, x] = k
    return c


def sky_rock(name, theme, sky_colours, crystal, general, tree=None, banks=None):
    """slabs that hang in the air: bare rock whose foot breaks off over the sky, a great crystal, plates of light"""
    import hisui
    import hisui_sky as sky
    import ransei
    leaf = theme['leaf']
    t = {**theme, 'rock': [*theme['rock'][:5], leaf[12], leaf[13], *theme['rock'][7:]]}
    s = ransei.kingdom(name, t, tree, general, {'view': sky_colours, 'zero': crystal, **(banks or {})}, water=False, rocks=False)
    s.shown = '.m'
    ransei.ground(s, 'm', 'floor')
    hisui.cliff(s, 'K', 'floor', 'x', 'floor', 'cliff, bare on top', against='.')
    hisui.stairs(s)
    s.letters['m']['joins'] += 'Kx'
    sky.put_sky(s)
    s.letters['O']['joins'] += 'Kx'
    put_light(s)
    s.letters['O']['joins'] += 'B'
    s.squeeze(3)
    sky.put_clouds(s)
    zero.stuff(s, ('small crystals', 'crystals', 'great crystals'))
    s.thing('plate of light', [Layer(plate(), 'zero')], 0, open_=((0, 0),), on=True)
    s.thing('plate that leads away', [Layer(plate(), 'zero')], 0, door=(0, 0), on=True)
    plants.boulders(s, (0, 1, 2))
    return s


def put_light(s, c='B', ground='sky', bank='zero'):
    """`B`, a way of light from slab to slab over the sky, two tiles wide or more, walked on"""
    from canvas import Canvas
    from grounds import SIDES
    from paldea_zero import ZERO

    def one(near):
        d = Canvas(16, 16, ZERO)
        for y in range(16):
            for x in range(16):
                e = min([99] + [q for bit, q in ((1, y), (4, 15 - y), (8, x), (2, 15 - x)) if not near & bit])
                if e > 1 or (x + y) % 2 and e == 1:
                    d.px[y, x] = 7 if e < 3 else 6 if (x + y * 3) % 8 in (0, 1) else 8 if (x * 3 + y) % 32 == 5 else 12
        return d
    s.letters[c] = {'name': 'way of light', 'mask': {k: s.cell([Layer(one(v), bank)], 0, 0, s.grounds[ground], False, 0) for k, v in SIDES.items()}, 'joins': 'm.d'}
    return s
