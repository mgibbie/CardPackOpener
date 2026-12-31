"""AlolaLava: black rock: Wela Volcano Park with its dance floor, Route 7, the volcano's foot."""
from build import Layer
from canvas import Canvas
from grounds import fence, letter, paved, ROCK
from joins import far, RIM
from land import BLACK, land
from wilds import cairn, dance_floor, FIRE, FIRES, hot_ground, lava_pool, vent


def make(general):
    s = land('Lava', general, BLACK, {'fire': FIRE}, flowers='')
    a = s.letters
    a['k'] = letter(s, 'the dance floor: great flat stones', 'rock', ROCK, paved(dance_floor, 'pP', 'R'), joins='g')

    def hot(x, y, near):
        d, side = far(x, y, near, 7)
        k = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * 1.2
        return None if d < k else 'K' if d < k + 1 else 'r' if d < k + 2 and side[:1] != 's' else hot_ground(x, y)
    a['g'] = letter(s, 'cooled lava with glowing cracks, walked on', 'fire', FIRES, hot, joins='dkC')
    s.know('dirt', a['d']['blob'])
    s.know('lava', a['g']['blob'])
    a['L'] = letter(s, 'molten lava, solid', 'fire', FIRES, lava_pool, ground='lava', solid=True)
    a['L']['loose'] = [s.ground_tile([Layer(Canvas(16, 16, FIRES).fill(lambda x, y: True, lambda x, y, k=k: lava_pool(x, y, 255, k)), 'fire')], ground='lava') for k in (2, 1, 2, 2)]
    a['g'] = {**a['g'], 'joins': 'dkCL'}
    s.know('stones', a['k']['blob'])
    s.thing('steam vent', [Layer(vent(), 'fire')], 2, grounds=('lawn', 'lava', 'dirt'))
    s.thing('cairn', [Layer(cairn(), 'rock')], 1, grounds=('lawn', 'lava', 'dirt'))
    return s, NOTE


NOTE = ('The volcano. Letters: C black rock, S / d as everywhere (d is black ash), g cooled lava with glowing cracks (walked on), L molten lava (solid, always inside a field of g), k dance floor of flat stones, x wooden rail, p boardwalk, T island trees, s b ~ w. '
        'Give "on lava" to a vent that stands on g.')
