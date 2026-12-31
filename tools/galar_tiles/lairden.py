"""GalarLairden: behind MAX LAIR's gate: the great pink den; and the dark hall where the air is torn open (second set of lair)."""
from build import Layer
from galar_caves import boulder, cave, light, lit
from galar_lair import great_den, PINK, B, tear

RAMP = 'b0a0d0 8878b0 685894 4c3e74 382c5a 281e44 140e26'
# the same tear with another world's light: blue, gold
BLUE = [*PINK[:2], 'dcf4ff', 'a0dcff', '58b0f8', '3070d0', '1c3c84', '101c4c', *PINK[8:]]
GOLD = [*PINK[:2], 'fff4c8', 'ffe078', 'f8b040', 'd07020', '7c3820', '401c1c', *PINK[8:]]


def make(general):
    s = cave('Lairden', general, RAMP, banks={'lit': lit(RAMP, 'ff70c8', .55, .28), 'pink': PINK, 'blue': BLUE, 'gold': GOLD})
    light(s, name='pink light on the floor, walked on')
    s.thing('great den', [Layer(great_den(), 'pink')], 4, grounds=('floor', 'light'), on=True, note='its upper four rows are light alone, over the player; room round it for four')
    for bank in ('pink', 'blue', 'gold'):
        s.thing('tear, ' + bank, [Layer(tear(), bank)], 3, grounds=('floor',), on=True, note='one touches its last row')
    s.thing('great tear', [Layer(tear(5, 7), 'pink')], 5, grounds=('floor',), on=True)
    s.thing('boulder', [Layer(boulder(), 'rock')], 1, grounds=('floor',), on=True)
    return s, 'The den and the hall of tears. Letters of the Hoenn cave; l pink light on the floor.'
