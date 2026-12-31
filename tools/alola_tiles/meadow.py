"""AlolaMeadow: the flower meadows of Melemele and Akala and the country round them, tan rock: Melemele Meadow, Routes 4 and 5, Akala Outskirts.
Its twin for Ula'ula and Poni, with their flowers and bridges, is AlolaFarMeadow (farmeadow.py): one set had no room for the tiles of both."""
from build import Layer
from land import land, KINDS, TAN
from plants import leafy, plumeria
from white import SUNNY
from wreck import camper


LAWN = ('73c5a4', 'a4d5c5', '41b483')          # Emerald's lawn: itself, light, dark


def country(name, general, flowers, more=None):
    """what both sets of meadows have. The colours of flowers a set does not have are the lawn's: where a plant stands on the edge of a bed, lawn and
    bed are one piece in one palette, and without them the lawn there turns to the leaves' bright green"""
    s = land(name, general, TAN, more, flowers=flowers)
    free = [n - 1 for k, (_, first) in KINDS.items() if k not in flowers for n in range(first, first + 3)]
    free = [n for n in free if n not in (3, 4)]      # two of the yellows are the hearts of the other flowers
    s.colours['bloom'] = [dict(zip(free, LAWN)).get(n, c) for n, c in enumerate(s.colours['bloom'])]
    s.thing('plumeria', [Layer(plumeria(), 'g2')], 1, on=True)
    s.thing('banana plant', [Layer(leafy(), 'g2')], 1, on=True)
    return s


def make(general):
    s = country('Meadow', general, 'yi', {'sunny': SUNNY})
    s.thing('yellow camper', [Layer(camper(), 'sunny')], 1, door=(2, 3))
    return s, NOTE


NOTE = ('Open country with tan rock. Letters: y yellow, i pink flowers, walked through like tall grass (wild POKéMON); p boardwalk (over water, and through flowers), x wooden fence, C tan rock, d tan path, '
        'S stairs in rock, / slope, T island trees, s b ~ w as everywhere. Red and violet flowers and the bridges are in AlolaFarMeadow.')
