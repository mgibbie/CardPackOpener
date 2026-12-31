"""AlolaBeachfront: the promenade of Hau'oli and its beach: the streets of AlolaHauoli without police, salon and photo club, and in their room parasols and loungers."""
import hauoli
from beach import lounger, parasol, TOYS
from build import Layer
from canvas import Canvas

LEFT_OUT = ('salon', 'photo club', 'police station', 'patrol car', 'swimming pool')
PAIRS = {'red': ('e', 'blue'), 'teal': ('e', 'coral'), 'yellow': ('R', 'sunny')}       # the letter of the stripes, and the look that says its colour


def worn(toy, colour):
    """a thing of the beach in the letters of the houses, its second colour white"""
    new = {TOYS[a]: b for a, b in {'K': 'K', 'r': colour, 'R': colour, '*': '*', 'w': 'w', 'v': 'W', 's': 't', 'S': 'T'}.items()}
    c = Canvas(toy.w, toy.h)
    for y in range(toy.h):
        for x in range(toy.w):
            if toy.get(x, y):
                c.dot(x, y, new[toy.get(x, y)])
    return c


def make(general):
    s, note = hauoli.make(general, 'gTileset_AlolaBeachfront', LEFT_OUT)
    for name, (letter, look) in PAIRS.items():
        s.thing(name + ' parasol', [Layer(worn(parasol('r*', shade=False), letter), look)], 1, grounds=('sand',), on=True)
    for name in ('red', 'teal'):
        letter, look = PAIRS[name]
        s.thing(name + ' lounger', [Layer(worn(lounger('r*'), letter), look)], 0, grounds=('sand',), on=True)
    return s, note + ' On the beach: parasols in three colours, a lounger or two beside each; never more than two alike in one view.'
