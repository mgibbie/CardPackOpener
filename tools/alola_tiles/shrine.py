"""AlolaShrine: the outsides of the ruins of the four guardians, in the colour of each island."""
from alola import doors
from build import Layer
from beach import drifts
from land import land, MOSSED, ruins
from temples import fire_bowl, hall, offering, petals, roots, stone_slab, TAPU, tiki, wet_stone

ISLE = {'yellow': 'Conflict, Melemele', 'pink': 'Life, Akala', 'red': "Abundance, Ula'ula", 'purple': 'Hope, Poni'}


def make(general):
    s = land('Shrine', general, MOSSED, dict(TAPU), flowers='', wood=False)
    del s.letters['p']                                       # four halls fill the set
    ruins(s, beast=False, gate=False)
    front = ('lawn',)                                        # the rest of what stands on stones is laid by tools/mapkit/mix.py where a map wants it
    for k in TAPU:
        doors(s, 'hall ' + k, [Layer(hall(), k)], [(3, 5)], over=1, grounds=('lawn',), note='the Ruins of ' + ISLE[k])
        s.thing('stone slab ' + k, [Layer(stone_slab(), k)], 0, grounds=('stones',))
        s.thing('tiki ' + k, [Layer(tiki(), k)], 1, grounds=front)
        s.thing('offering table ' + k, [Layer(offering(), k)], 1, grounds=front)
        s.thing('fire bowl ' + k, [Layer(fire_bowl(), k)], 1, grounds=front)
    s.thing('roots in blossom', [Layer(roots(), 'pink')], 0, grounds=front, on=True, note="Akala's sign: not walked on")
    s.thing('yellow petals', [Layer(petals(), 'yellow')], 0, open_=((0, 0), (1, 0), (2, 0)), grounds=front, on=True, note="Melemele's sign: walked on")
    s.thing('wet stone', [Layer(wet_stone(), 'sea')], 0, open_=((0, 0), (1, 0)), grounds=('stones',), on=True, note="Poni's sign: walked on")
    drifts(s, ('stones', 'dirt'))
    return s, NOTE


NOTE = ('The ruins of the four guardians from outside. Letters: k old paving of great stones, M low ruined wall, C weathered rock, S / d as everywhere, x wooden fence, s b ~ w (trees: the round ones of General). Each island has its colour: yellow Melemele, pink Akala, red Ula\'ula, purple Poni. '
        'A hall is seven wide and six high with its door in the fourth column; the stone slab stands before the door while the hall is shut. '
        'Each island has a sign of its own round its hall: yellow petals (Melemele), roots in blossom (Akala), sand drift on the lowest row of the paving (Ula\'ula), wet stone (Poni). "sunk slabs" lie on the first tiles of the path d below the paving.')
