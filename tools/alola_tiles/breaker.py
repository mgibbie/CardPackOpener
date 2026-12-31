"""AlolaBreaker: Poni's Breaker Coast and its Wilds: their violet rock, the paving of the old kingdom, and the front of the guardian's hall in the cliff."""
from alola import sea_rock
from build import Layer
from land import land, PURPLE, ruins
from wanted import rock_hall
from wilds import spout, standing


def make(general):
    s = land('Breaker', general, PURPLE, flowers='z', boards=False)
    del s.letters['x']
    ruins(s, gate=False, wall=False)
    s.thing('standing stone', [Layer(standing(14, 28, 1), 'rock')], 1, grounds=('lawn', 'stones'))
    s.thing('spout', [Layer(spout(), 'sea')], 1, on=True, note='the sea comes up through a hole in the rock: on paving, rock or wet sand')
    s.thing('hall in the rock', [Layer(rock_hall(), 'rock')], 0, door=(2, 3), on=True, note='it takes the place of the cliff behind it')
    s.things['hall in the rock']['on'] = 'C'
    s.skip = ('lip',)                                               # its piers end in open water, plain as those of the coast beside it
    sea_rock(s)
    return s, NOTE


NOTE = ('The coast of breakers. Letters: C purple rock, S d as everywhere, k old paving of great stones, z purple flowers (tall grass), T island trees, s b ~ w o. '
        'The hall in the rock is five wide and four high, its door in the third column; it stands in the face of a cliff C, its foot on the row before it.')
