"""AlolaAltar: the great altar of the sun and the moon above Vast Poni Canyon, and the lake with its temple."""
from alola import doors, shown
from build import Layer
from grounds import letter, steps
from land import land, PURPLE

MARBLE = [*PURPLE[:5], 'd0d6e4', 'eceef4', *PURPLE[7:14], 'd0d6e4']          # the same rock where white stone lies at its foot
from temples import A, back_wall, beast, lake_temple, pool, quay, SKY, stand, still_water, terrace, white_wall


def make(general):
    s = land('Altar', general, PURPLE, {'sky': SKY, 'marble': MARBLE}, flowers='', wood=False)
    a = s.letters
    a['#'] = letter(s, 'white paving of the old kingdom', 'sky', A, terrace, joins='kqw')
    s.know('white', a['#']['blob'])
    a['k'] = steps(s, 'sky', A, '*acdK', 'white stairs, any width and length', lip=False)
    a['W'] = letter(s, 'the wall of a white platform, solid', 'sky', A, white_wall, ground=None, solid=True, joins='k')
    a['q'] = letter(s, 'a clear pool in white stone, inside the paving', 'sky', A, pool, 0x10, level=1, ground=None)
    a['L'] = letter(s, 'a dark still lake', 'sky', A, still_water, 0x10, level=1, joins='#k')
    s.know('lake', a['L']['blob'])
    a['L']['against'] = {'#': {'blob': letter(s, '', 'sky', A, quay, 0x10, ground=None, thin=False)['blob']}}
    ids = [shown(s, i, {3: 'marble'}) for i in (104, 105, 106, 112, 113, 114, 120, 121, 122)]
    ids[4] = a['C']['rock']['flat']
    a['C']['rock']['against'] = {**a['C']['rock'].get('against', {}), '#Wk': ids}
    front = ('lawn', 'white')
    s.thing('altar wall', [Layer(back_wall('sun'), 'sky')], 1, grounds=('white',))
    doors(s, 'lake temple', [Layer(lake_temple('moon'), 'sky')], [(3, 6)], over=1, grounds=front)
    for kind in ('sun', 'moon'):
        s.thing('flute stand: ' + kind, [Layer(stand(kind), 'sky')], 1, grounds=('white',))
        s.thing('beast of the ' + kind, [Layer(beast(kind), 'sky')], 2, grounds=front)
    return s, NOTE


NOTE = ('The great altar and the lake temples. Letters: # white paving, k white stairs (as wide and as long as wanted, up to the north, set in a gap of W), W the wall of a white platform (solid, one row or more: a coping on top, a blue line at its foot), '
        'q clear pool inside #, L dark still lake (surfed on), C purple rock, S / d as everywhere, p boardwalk, x wooden fence, s b ~ w (its trees are the round green ones of General). # has a band of blue and gold along every end; where L meets it a wall of white stone stands in the water. The altar wall is nine wide and stands on #; a stand each for the two flutes; the lake temple has its door in the fourth column.')
