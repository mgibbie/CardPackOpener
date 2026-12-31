"""AlolaJungle: the deep wood: Lush Jungle, Poni Grove, Exeggutor Island, the wood on Route 8 and behind Route 5."""
from build import Layer
from falls import TEAL
from land import bridges, land, TAN
from plants import leafy
from wilds import cooking_pot, giant_plant, mossy, SHADE, trunk_bridge


def mirrored(c):
    c.px = c.px[:, ::-1].copy()
    return c


def make(general):
    s = land('Jungle', general, TAN, {'shade': SHADE}, flowers='ia', leaves='shade')
    s.colours['sea'] = TEAL
    s.thing('jungle plant', [Layer(leafy(), 'shade')], 1, on=True)
    s.thing('giant leaves', [Layer(giant_plant(), 'shade')], 1, on=True)
    s.thing('mossy boulder', [Layer(mossy(), 'shade')], 1, on=True)
    s.thing('mossy rock', [Layer(mossy(3, 2), 'shade')], 1)
    walk = ((0, 0), (0, 1))
    s.thing('trunk bridge', [Layer(trunk_bridge(), 'shade')], 0, open_=walk, grounds=('sea',))
    s.thing('trunk bridge west end', [Layer(trunk_bridge('root'), 'shade')], 0, open_=walk)
    e = trunk_bridge('broken')
    s.thing('trunk bridge east end', [Layer(e, 'shade')], 0, open_=walk)
    bridges(s)
    s.thing('hollow log, mouth to the west', [Layer(trunk_bridge('mouth'), 'shade')], 0, open_=walk)
    s.thing('hollow log, mouth to the east', [Layer(mirrored(trunk_bridge('mouth')), 'shade')], 0, open_=walk)
    s.thing('great cooking pot', [Layer(cooking_pot(), 'shade')], 1, grounds=('lawn', 'dirt'))
    return s, NOTE


NOTE = ('The deep wood: the same trees, palms and ferns as elsewhere in a darker green. Letters: T dark trees (make the walls of it, three deep), C tan rock, S / d, i pink and a red flowers (tall grass), p boardwalk, x wooden fence, s b ~ w. '
        'The mossy rock (3x3) is the great stone of the Lush Jungle. "hollow log, mouth to the west" (or east) is the end of a log one walks into: a warp on each of its two cells, trunk bridge pieces behind it. '
        '"great cooking pot" is three wide, its two lower rows solid.')
